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
    private static readonly TimeSpan DefaultExpiryWindow = TimeSpan.FromDays(7);

    public async Task<IEnumerable<ReservationListModel>> GetAllAsync(Guid? userId = null, ReservationState? state = null)
    {
      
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
            model.ExpiryDate = ComputeExpiry(e);
            return model;
        });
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
        await ReconcileReservedCopiesAsync(model.TitleId);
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
        await ReconcileReservedCopiesAsync(entity.TitleId, excludeReservationId: entity.Id);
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

    private async Task ReconcileReservedCopiesAsync(Guid titleId, Guid? excludeReservationId = null)
    {
        var activeReservationsQuery = unitOfWork.GetRepository<ReservationEntity>().Get()
            .Where(r => r.TitleId == titleId && r.State == ReservationState.Active);

        if (excludeReservationId.HasValue)
        {
            activeReservationsQuery = activeReservationsQuery.Where(r => r.Id != excludeReservationId.Value);
        }

        var activeReservationCount = await activeReservationsQuery.CountAsync();

        var copies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get(true)
            .Where(copy => copy.TitleId == titleId)
            .OrderBy(copy => copy.PurchaseDate)
            .ThenBy(copy => copy.Id)
            .ToListAsync();

        var reservableCopies = copies
            .Where(copy => copy.State is PhysicalCopyState.Available or PhysicalCopyState.Reserved)
            .ToList();

        var desiredReservedCount = Math.Min(activeReservationCount, reservableCopies.Count);
        var currentReservedCopies = reservableCopies
            .Where(copy => copy.State == PhysicalCopyState.Reserved)
            .ToList();

        if (currentReservedCopies.Count < desiredReservedCount)
        {
            var copiesToReserve = reservableCopies
                .Where(copy => copy.State == PhysicalCopyState.Available)
                .Take(desiredReservedCount - currentReservedCopies.Count);

            foreach (var copy in copiesToReserve)
            {
                copy.State = PhysicalCopyState.Reserved;
            }
        }
        else if (currentReservedCopies.Count > desiredReservedCount)
        {
            foreach (var copy in currentReservedCopies.Take(currentReservedCopies.Count - desiredReservedCount))
            {
                copy.State = PhysicalCopyState.Available;
            }
        }
    }
}
