using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Borrow;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class BorrowFacade(IUnitOfWork unitOfWork, IMapper mapper) : IBorrowFacade
{
    public async Task<IEnumerable<BorrowListModel>> GetAllAsync(Guid? userId = null, BorrowState? state = null)
    {
        var query = unitOfWork.GetRepository<BorrowEntity>().Get().AsQueryable();

        if (userId.HasValue)
            query = query.Where(b => b.UserId == userId.Value);
        if (state.HasValue)
            query = query.Where(b => b.BorrowState == state.Value);

        var entities = await query.ToListAsync();
        return entities.Select(mapper.Map<BorrowListModel>);
    }

    public async Task<IEnumerable<BorrowListModel>> GetOverdueAsync()
    {
        var entities = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .Where(b => b.BorrowState == BorrowState.Active && b.DueDate < DateTime.UtcNow)
            .ToListAsync();
        return entities.Select(mapper.Map<BorrowListModel>);
    }

    public async Task<BorrowDetailModel?> GetByIdAsync(Guid id)
    {
        
        var entity = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .Include(b => b.User)
            .Include(b => b.IssuedByEmployee)
            .Include(b => b.ReceivedByEmployee)
            .Include(b => b.PhysicalCopy).ThenInclude(c => c!.Title)
            .FirstOrDefaultAsync(b => b.Id == id);
        return entity is null ? null : mapper.Map<BorrowDetailModel>(entity);
    }

    public async Task<BorrowDetailModel> CreateAsync(BorrowCreateModel model, Guid issuedByEmployeeId)
    {
        var utcNow = DateTime.UtcNow;

        if (model.DueDate <= utcNow)
            throw new DomainException("DueDate must be in the future.");

        var copy = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get(true)
            .FirstOrDefaultAsync(c => c.Id == model.PhysicalCopyId)
            ?? throw new KeyNotFoundException($"PhysicalCopy {model.PhysicalCopyId} not found.");

        var userExists = await unitOfWork.GetUserManager().FindByIdAsync(model.UserId.ToString()) is not null;
        if (!userExists)
            throw new KeyNotFoundException($"User {model.UserId} not found.");

        if (await ReservationRules.ExpireReservationsAsync(unitOfWork, utcNow, copy.TitleId))
        {
            await unitOfWork.CommitAsync();
        }

        var activeReservationCount = await ReservationRules.CountActiveReservationsAsync(unitOfWork, copy.TitleId, utcNow);
        var reservableCopyCount = await ReservationRules.CountReservableCopiesAsync(unitOfWork, copy.TitleId);
        var userReservation = await ReservationRules.GetActiveReservationForUserAndTitleAsync(
            unitOfWork,
            model.UserId,
            copy.TitleId,
            utcNow);

        if (copy.State == PhysicalCopyState.Reserved && activeReservationCount == 0)
        {
            copy.State = PhysicalCopyState.Available;
        }

        if (copy.State != PhysicalCopyState.Available && copy.State != PhysicalCopyState.Reserved)
            throw new DomainException($"PhysicalCopy {model.PhysicalCopyId} is not available for borrowing (current state: {copy.State}).");

        if (copy.State == PhysicalCopyState.Reserved && userReservation is null)
            throw new DomainException("This copy is reserved and cannot be borrowed without an active reservation.");

        if (copy.State == PhysicalCopyState.Available &&
            userReservation is null &&
            reservableCopyCount > 0 &&
            activeReservationCount >= reservableCopyCount)
            throw new DomainException("All non-borrowed copies are currently reserved.");

        if (userReservation is not null)
        {
            userReservation.State = ReservationState.Fulfilled;
        }

        var entity = new BorrowEntity
        {
            Id = Guid.NewGuid(),
            UserId = model.UserId,
            PhysicalCopyId = model.PhysicalCopyId,
            DueDate = model.DueDate,
            BorrowTimeStamp = utcNow,
            BorrowState = BorrowState.Active,
            ReturnState = ReturnState.NotReturned,
            IssuedByEmployeeId = issuedByEmployeeId,
        };

        copy.State = PhysicalCopyState.Borrowed;
        await unitOfWork.GetRepository<PhysicalCopyEntity>().UpdateAsync(copy);

        var created = await unitOfWork.GetRepository<BorrowEntity>().InsertAsync(entity);
        if (userReservation is not null)
        {
            await ReservationRules.ReconcileReservedCopiesAsync(
                unitOfWork,
                copy.TitleId,
                excludedReservationIds: new HashSet<Guid> { userReservation.Id });
        }

        await unitOfWork.CommitAsync();
        return mapper.Map<BorrowDetailModel>(created);
    }

    public async Task<BorrowDetailModel> ReturnAsync(Guid borrowId, BorrowReturnModel model, Guid receivedByEmployeeId)
    {
        
        var entity = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .Include(b => b.PhysicalCopy)
            .FirstOrDefaultAsync(b => b.Id == borrowId)
            ?? throw new KeyNotFoundException($"Borrow {borrowId} not found.");

        if (entity.BorrowState != BorrowState.Active)
            throw new DomainException($"Borrow {borrowId} cannot be returned because it is already in state '{entity.BorrowState}'.");

        entity.BorrowState = BorrowState.Returned;
        entity.ReturnState = model.ReturnState;
        entity.ReceivedByEmployeeId = receivedByEmployeeId;

        if (entity.PhysicalCopy is null)
            throw new KeyNotFoundException($"PhysicalCopy for borrow {borrowId} could not be loaded.");

        entity.PhysicalCopy.State = model.ReturnState switch
        {
            ReturnState.ReturnedDamaged => PhysicalCopyState.Damaged,
            _ => PhysicalCopyState.Available,
        };

        await ReservationRules.ReconcileReservedCopiesAsync(unitOfWork, entity.PhysicalCopy.TitleId);
        var updated = await unitOfWork.GetRepository<BorrowEntity>().UpdateAsync(entity,q=>q.Include(b => b.PhysicalCopy));
        await unitOfWork.CommitAsync();
        return mapper.Map<BorrowDetailModel>(updated);
    }
}
