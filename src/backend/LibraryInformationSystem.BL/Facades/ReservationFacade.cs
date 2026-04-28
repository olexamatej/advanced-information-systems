using LibraryInformationSystem.BL.Facades.Interfaces;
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
    public async Task<IEnumerable<ReservationListModel>> GetAllAsync(Guid? userId = null, ReservationState? state = null)
    {
        if (await ReservationRules.ExpireReservationsAsync(unitOfWork, DateTime.UtcNow))
        {
            await unitOfWork.CommitAsync();
        }

        var query = unitOfWork.GetRepository<ReservationEntity>().Get()
            .Include(r => r.Title)
            .AsQueryable();

        if (userId.HasValue)
            query = query.Where(r => r.UserId == userId.Value);
        if (state.HasValue)
            query = query.Where(r => r.State == state.Value);

        var entities = await query.ToListAsync();
        return entities.Select(e =>
        {
            var model = mapper.Map<ReservationListModel>(e);
            model.ExpiryDate = ReservationRules.ComputeExpiry(e);
            return model;
        });
    }

    public async Task<ReservationDetailModel?> GetByIdAsync(Guid id)
    {
        if (await ReservationRules.ExpireReservationsAsync(unitOfWork, DateTime.UtcNow))
        {
            await unitOfWork.CommitAsync();
        }

        var entity = await unitOfWork.GetRepository<ReservationEntity>().Get()
            .Include(r => r.Title).ThenInclude(t => t!.Authors)
            .Include(r => r.Title).ThenInclude(t => t!.CoverImage)
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (entity is null) return null;

        var model = mapper.Map<ReservationDetailModel>(entity);
        model.ExpiryDate = ReservationRules.ComputeExpiry(entity);
        model.QueuePosition = entity.State == ReservationState.Active
            ? await ComputeQueuePositionAsync(unitOfWork, entity.TitleId, id)
            : 0;
        return model;
    }

    public async Task<ReservationDetailModel> CreateAsync(ReservationCreateModel model)
    {
        var utcNow = DateTime.UtcNow;

        var titleExists = await unitOfWork.GetRepository<TitleEntity>().Get()
            .AnyAsync(t => t.Id == model.TitleId);
        if (!titleExists)
            throw new KeyNotFoundException($"Title {model.TitleId} not found.");

        var userExists = await unitOfWork.GetUserManager().FindByIdAsync(model.UserId.ToString()) is not null;
        if (!userExists)
            throw new KeyNotFoundException($"User {model.UserId} not found.");

        if (await ReservationRules.ExpireReservationsAsync(unitOfWork, utcNow, model.TitleId))
        {
            await unitOfWork.CommitAsync();
        }

        var reservableCopyCount = await ReservationRules.CountReservableCopiesAsync(unitOfWork, model.TitleId);
        if (reservableCopyCount == 0)
            throw new DomainException("Reservations can be created only when at least one non-borrowed copy exists.");

        var activeReservationCount = await ReservationRules.CountActiveReservationsAsync(unitOfWork, model.TitleId, utcNow);
        if (activeReservationCount >= reservableCopyCount)
            throw new DomainException("All non-borrowed copies are already reserved.");

        var entity = new ReservationEntity
        {
            Id = Guid.NewGuid(),
            UserId = model.UserId,
            TitleId = model.TitleId,
            ReservationTimeStamp = utcNow,
            State = ReservationState.Active,
        };

        var created = await unitOfWork.GetRepository<ReservationEntity>().InsertAsync(entity);
        await ReservationRules.ReconcileReservedCopiesAsync(unitOfWork, model.TitleId);
        await unitOfWork.CommitAsync();

        var result = mapper.Map<ReservationDetailModel>(created);
        result.ExpiryDate = ReservationRules.ComputeExpiry(created);
        result.QueuePosition = await ComputeQueuePositionAsync(unitOfWork, entity.TitleId, created.Id);
        return result;
    }

    public async Task CancelAsync(Guid id)
    {
        if (await ReservationRules.ExpireReservationsAsync(unitOfWork, DateTime.UtcNow))
        {
            await unitOfWork.CommitAsync();
        }

        var entity = await unitOfWork.GetRepository<ReservationEntity>().Get()
            .FirstOrDefaultAsync(r => r.Id == id);

        if (entity is null) throw new KeyNotFoundException($"Reservation {id} not found.");

        if (entity.State != ReservationState.Active)
            throw new DomainException($"Reservation {id} cannot be cancelled because it is already in state '{entity.State}'.");

        entity.State = ReservationState.Cancelled;
        await ReservationRules.ReconcileReservedCopiesAsync(
            unitOfWork,
            entity.TitleId,
            excludedReservationIds: new HashSet<Guid> { entity.Id });
        await unitOfWork.GetRepository<ReservationEntity>().UpdateAsync(entity);
        await unitOfWork.CommitAsync();
    }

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
