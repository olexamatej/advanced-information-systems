using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.User;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class UserFacade(IUnitOfWork unitOfWork, IMapper mapper) : IUserFacade
{
    private const string DefaultRole = "Customer";

    public async Task<PageResult<UserListModel>> GetAllAsync(UserListQueryModel listQuery)
    {
        var query = unitOfWork.GetUserManager().Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(listQuery.Search))
        {
            var search = listQuery.Search.Trim();
            query = query.Where(u => u.Name.Contains(search) || u.Surname.Contains(search) || u.Email!.Contains(search));
        }

        if (listQuery.Banned.HasValue)
            query = query.Where(u => u.UserBanned == listQuery.Banned.Value);

        var total = await query.CountAsync();

        var users = await query
            .OrderBy(u => u.Surname)
            .ThenBy(u => u.Name)
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();

        var userIds = users.Select(u => u.Id).ToList();
        var statsMap = await BuildStatsMapAsync(userIds);

        var models = new List<UserListModel>();
        foreach (var user in users)
        {
            var model = mapper.Map<UserListModel>(user);
            model.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
            if (statsMap.TryGetValue(user.Id, out var stats))
            {
                model.ActiveBorrows = stats.ActiveBorrows;
                model.TotalBorrows = stats.TotalBorrows;
                model.OverdueBorrows = stats.OverdueBorrows;
                model.ActiveReservations = stats.ActiveReservations;
                model.UnpaidFines = stats.UnpaidFines;
            }
            if (!string.IsNullOrWhiteSpace(listQuery.Role) && !model.Roles.Contains(listQuery.Role))
                continue;

            models.Add(model);
        }

        var pageItems = models.ToList();
        return PageResult<UserListModel>.Create(pageItems, total, listQuery);
    }

    public async Task<UserDetailModel?> GetByIdAsync(Guid id)
    {
        var user = await unitOfWork.GetUserManager().FindByIdAsync(id.ToString());
        if (user is null) return null;

        var model = mapper.Map<UserDetailModel>(user);
        model.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
        await PopulateStatsAsync(model, user.Id);
        return model;
    }

    public async Task<UserDetailModel> CreateAsync(UserCreateModel model)
    {
        var user = new UserEntity
        {
            Name = model.Name,
            Surname = model.Surname,
            Email = model.Email,
            UserName = model.Email,
        };

        var result = await unitOfWork.GetUserManager().CreateAsync(user, model.Password);
        if (!result.Succeeded)
            throw new DomainException(result.Errors.Select(e => e.Description));

        var roleResult = await unitOfWork.GetUserManager().AddToRoleAsync(user, DefaultRole);
        if (!roleResult.Succeeded)
        {
            await unitOfWork.GetUserManager().DeleteAsync(user);
            throw new DomainException(roleResult.Errors.Select(e => e.Description));
        }

        var created = mapper.Map<UserDetailModel>(user);
        await unitOfWork.CommitAsync();
        created.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
        await PopulateStatsAsync(created, user.Id);
        return created;
    }

    public async Task<UserDetailModel> UpdateAsync(UserUpdateModel model)
    {
        var user = await unitOfWork.GetUserManager().FindByIdAsync(model.Id.ToString())
            ?? throw new KeyNotFoundException($"User {model.Id} not found.");

        user.Name = model.Name;
        user.Surname = model.Surname;
        user.Email = model.Email;
        user.UserName = model.Email;

        await unitOfWork.GetUserManager().UpdateAsync(user);
        await unitOfWork.CommitAsync();

        var result = mapper.Map<UserDetailModel>(user);
        result.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
        await PopulateStatsAsync(result, user.Id);
        return result;
    }

    public async Task<UserDetailModel> SetBannedAsync(Guid id, bool banned)
    {
        var user = await unitOfWork.GetUserManager().FindByIdAsync(id.ToString())
            ?? throw new KeyNotFoundException($"User {id} not found.");

        user.UserBanned = banned;
        await unitOfWork.GetUserManager().UpdateAsync(user);
        await unitOfWork.CommitAsync();

        var result = mapper.Map<UserDetailModel>(user);
        result.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
        await PopulateStatsAsync(result, user.Id);
        return result;
    }

    public async Task<UserDetailModel> UpdateRoleAsync(UserRoleUpdateModel model)
    {
        var user = await unitOfWork.GetUserManager().FindByIdAsync(model.UserId.ToString())
            ?? throw new KeyNotFoundException($"User {model.UserId} not found.");

        foreach (var role in model.RoleNames)
        {
            if (!await unitOfWork.GetRoleManager().RoleExistsAsync(role))
                throw new KeyNotFoundException($"Role '{role}' does not exist.");
        }

        var currentRoles = await unitOfWork.GetUserManager().GetRolesAsync(user);
        if (currentRoles.Count > 0)
        {
            var removeResult = await unitOfWork.GetUserManager().RemoveFromRolesAsync(user, currentRoles);
            if (!removeResult.Succeeded)
                throw new DomainException(removeResult.Errors.Select(e => e.Description));
        }

        var addResult = await unitOfWork.GetUserManager().AddToRolesAsync(user, model.RoleNames);
        if (!addResult.Succeeded)
            throw new DomainException(addResult.Errors.Select(e => e.Description));

        await unitOfWork.CommitAsync();

        var refreshedUser = await unitOfWork.GetUserManager().FindByIdAsync(model.UserId.ToString())
            ?? throw new KeyNotFoundException($"User {model.UserId} not found after role update.");

        var result = mapper.Map<UserDetailModel>(refreshedUser);
        result.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(refreshedUser)).ToList();
        await PopulateStatsAsync(result, refreshedUser.Id);
        return result;
    }

    private record UserStats(int ActiveBorrows, int TotalBorrows, int OverdueBorrows, int ActiveReservations, double UnpaidFines);

    private async Task<Dictionary<Guid, UserStats>> BuildStatsMapAsync(List<Guid> userIds)
    {
        var now = DateTime.UtcNow;

        var activeBorrowsTask = unitOfWork.GetRepository<BorrowEntity>().Get()
            .Where(b => userIds.Contains(b.UserId) && b.BorrowState == BorrowState.Active)
            .GroupBy(b => b.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var totalBorrowsTask = unitOfWork.GetRepository<BorrowEntity>().Get()
            .Where(b => userIds.Contains(b.UserId))
            .GroupBy(b => b.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var overdueBorrowsTask = unitOfWork.GetRepository<BorrowEntity>().Get()
            .Where(b => userIds.Contains(b.UserId) && b.BorrowState == BorrowState.Active && b.DueDate < now)
            .GroupBy(b => b.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var activeReservationsTask = unitOfWork.GetRepository<ReservationEntity>().Get()
            .Where(r => userIds.Contains(r.UserId) && r.State == ReservationState.Active)
            .GroupBy(r => r.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var unpaidFinesTask = unitOfWork.GetRepository<FineEntity>().Get()
            .Where(f => userIds.Contains(f.UserId) && !f.Paid)
            .GroupBy(f => f.UserId)
            .Select(g => new { UserId = g.Key, Total = g.Sum(f => (double?)f.Amount) ?? 0 })
            .ToDictionaryAsync(x => x.UserId, x => x.Total);

        await Task.WhenAll(activeBorrowsTask, totalBorrowsTask, overdueBorrowsTask, activeReservationsTask, unpaidFinesTask);

        var map = new Dictionary<Guid, UserStats>();
        foreach (var id in userIds)
        {
            map[id] = new UserStats(
                activeBorrowsTask.Result.GetValueOrDefault(id),
                totalBorrowsTask.Result.GetValueOrDefault(id),
                overdueBorrowsTask.Result.GetValueOrDefault(id),
                activeReservationsTask.Result.GetValueOrDefault(id),
                unpaidFinesTask.Result.GetValueOrDefault(id)
            );
        }
        return map;
    }

    private async Task<UserListModel> ToListModelAsync(UserEntity user)
    {
        var model = mapper.Map<UserListModel>(user);
        model.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
        await PopulateStatsAsync(model, user.Id);
        return model;
    }

    private async Task PopulateStatsAsync(IUserStats model, Guid userId)
    {
        var now = DateTime.UtcNow;
        var borrows = unitOfWork.GetRepository<BorrowEntity>().Get().Where(b => b.UserId == userId);
        model.ActiveBorrows = await borrows.CountAsync(b => b.BorrowState == BorrowState.Active);
        model.TotalBorrows = await borrows.CountAsync();
        model.OverdueBorrows = await borrows.CountAsync(b => b.BorrowState == BorrowState.Active && b.DueDate < now);
        model.ActiveReservations = await unitOfWork.GetRepository<ReservationEntity>().Get()
            .CountAsync(r => r.UserId == userId && r.State == ReservationState.Active);
        model.UnpaidFines = await unitOfWork.GetRepository<FineEntity>().Get()
            .Where(f => f.UserId == userId && !f.Paid)
            .SumAsync(f => (double?)f.Amount) ?? 0;
    }
}
