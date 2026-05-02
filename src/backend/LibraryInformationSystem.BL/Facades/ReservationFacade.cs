using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.Reservation;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class ReservationFacade(IUnitOfWork unitOfWork, IMapper mapper) : IReservationFacade
{
    private static readonly TimeSpan DefaultExpiryWindow = TimeSpan.FromDays(7);

    public async Task<PageResult<ReservationListModel>> GetAllAsync(ReservationListQueryModel listQuery)
    {
        var query = unitOfWork.GetRepository<ReservationEntity>().Get()
            .Include(r => r.Title)
            .Include(r => r.User)
            .AsQueryable();

        if (listQuery.UserId.HasValue)
            query = query.Where(r => r.UserId == listQuery.UserId.Value);
        if (listQuery.TitleId.HasValue)
            query = query.Where(r => r.TitleId == listQuery.TitleId.Value);
        if (listQuery.State.HasValue)
            query = query.Where(r => r.State == listQuery.State.Value);

        var total = await query.CountAsync();
        var entities = await query
            .OrderByDescending(r => r.ReservationTimeStamp)
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();
        var items = entities.Select(e =>
        {
            var model = mapper.Map<ReservationListModel>(e);
            model.ExpiryDate = ComputeExpiry(e);
            model.UserName = e.User is null ? null : $"{e.User.Name} {e.User.Surname}";
            model.UserEmail = e.User?.Email;
            return model;
        }).ToList();
        return PageResult<ReservationListModel>.Create(items, total, listQuery);
    }

    public async Task<ReservationDetailModel?> GetByIdAsync(Guid id)
    {
      
        var entity = await unitOfWork.GetRepository<ReservationEntity>().Get()
            .Include(r => r.Title).ThenInclude(t => t!.Authors)
            .Include(r => r.Title).ThenInclude(t => t!.CoverImage)
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (entity is null) return null;

        var model = mapper.Map<ReservationDetailModel>(entity);
        model.ExpiryDate = ComputeExpiry(entity);
        model.QueuePosition = await ComputeQueuePositionAsync(unitOfWork, entity.TitleId, id);
        return model;
    }

    public async Task<ReservationDetailModel> CreateAsync(ReservationCreateModel model)
    {
        var titleExists = await unitOfWork.GetRepository<TitleEntity>().Get()
            .AnyAsync(t => t.Id == model.TitleId);
        if (!titleExists)
            throw new KeyNotFoundException($"Title {model.TitleId} not found.");

        var userExists = await unitOfWork.GetUserManager().FindByIdAsync(model.UserId.ToString()) is not null;
        if (!userExists)
            throw new KeyNotFoundException($"User {model.UserId} not found.");

        var entity = new ReservationEntity
        {
            Id = Guid.NewGuid(),
            UserId = model.UserId,
            TitleId = model.TitleId,
            ReservationTimeStamp = DateTime.UtcNow,
            State = ReservationState.Active,
        };

        var created = await unitOfWork.GetRepository<ReservationEntity>().InsertAsync(entity);
        await unitOfWork.CommitAsync();

        var result = mapper.Map<ReservationDetailModel>(created);
        result.ExpiryDate = ComputeExpiry(created);
        result.QueuePosition = await ComputeQueuePositionAsync(unitOfWork, entity.TitleId, created.Id);
        return result;
    }

    public async Task CancelAsync(Guid id)
    {
      
        var entity = await unitOfWork.GetRepository<ReservationEntity>().Get()
            .FirstOrDefaultAsync(r => r.Id == id);

        if (entity is null) throw new KeyNotFoundException($"Reservation {id} not found.");

        if (entity.State != ReservationState.Active)
            throw new DomainException($"Reservation {id} cannot be cancelled because it is already in state '{entity.State}'.");

        entity.State = ReservationState.Cancelled;
        await unitOfWork.GetRepository<ReservationEntity>().UpdateAsync(entity);
        await unitOfWork.CommitAsync();
    }

    private static DateTime? ComputeExpiry(ReservationEntity entity)
        => entity.State == ReservationState.Active
            ? entity.ReservationTimeStamp.Add(DefaultExpiryWindow)
            : null;

    private static async Task<int> ComputeQueuePositionAsync(IUnitOfWork unitOfWork, Guid titleId, Guid reservationId)
    {
        var queue = await unitOfWork.GetRepository<ReservationEntity>().Get()
            .Where(r => r.TitleId == titleId && r.State == ReservationState.Active)
            .OrderBy(r => r.ReservationTimeStamp)
            .Select(r => r.Id)
            .ToListAsync();
        var pos = queue.IndexOf(reservationId);
        return pos >= 0 ? pos + 1 : queue.Count + 1;
    }
}
