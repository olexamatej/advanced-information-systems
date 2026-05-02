using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.User;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class UserFacade(IUnitOfWork unitOfWork, IMapper mapper) : IUserFacade
{
    private const string DefaultRole = "Customer";

    public async Task<IEnumerable<UserListModel>> GetAllAsync(string? search = null)
    {
        var query = unitOfWork.GetUserManager().Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(u => u.Name.Contains(search) || u.Surname.Contains(search) || u.Email!.Contains(search));

        var users = await query.ToListAsync();

        var models = new List<UserListModel>();
        foreach (var user in users)
        {
            var model = mapper.Map<UserListModel>(user);
            model.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
            models.Add(model);
        }
        return models;
    }

    public async Task<UserDetailModel?> GetByIdAsync(Guid id)
    {
        var user = await unitOfWork.GetUserManager().FindByIdAsync(id.ToString());
        if (user is null) return null;

        var model = mapper.Map<UserDetailModel>(user);
        model.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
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
        return result;
    }

    public async Task<UserDetailModel> UpdateRoleAsync(UserRoleUpdateModel model)
    {
        await unitOfWork.BeginTransactionAsync();
        var user = await unitOfWork.GetUserManager().FindByIdAsync(model.UserId.ToString())
            ?? throw new KeyNotFoundException($"User {model.UserId} not found.");

        var currentRoles = await unitOfWork.GetUserManager().GetRolesAsync(user);
        await unitOfWork.GetUserManager().RemoveFromRolesAsync(user, currentRoles);
        await unitOfWork.CommitAsync();
        
        if (!await unitOfWork.GetRoleManager().RoleExistsAsync(model.Role))
            throw new KeyNotFoundException($"Role '{model.Role}' does not exist.");

        await unitOfWork.GetUserManager().AddToRoleAsync(user, model.Role);
        await unitOfWork.CommitAsync();
        
        await unitOfWork.CommitTransactionAsync();
        var result = mapper.Map<UserDetailModel>(user);
        result.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
        return result;
    }
}
