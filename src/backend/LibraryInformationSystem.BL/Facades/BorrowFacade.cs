using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Borrow;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class BorrowFacade(IUnitOfWork unitOfWork, IMapper mapper) : IBorrowFacade
{
    public async Task<PageResult<BorrowListModel>> GetAllAsync(BorrowListQueryModel listQuery)
    {
        var query = unitOfWork.GetRepository<BorrowEntity>().Get()
            .Include(b => b.User)
            .Include(b => b.PhysicalCopy).ThenInclude(c => c!.Title)
            .AsQueryable();

        if (listQuery.UserId.HasValue)
            query = query.Where(b => b.UserId == listQuery.UserId.Value);
        if (listQuery.State.HasValue)
        {
            query = listQuery.State.Value == BorrowState.Overdue
                ? query.Where(b => b.BorrowState == BorrowState.Active && b.DueDate < DateTime.UtcNow)
                : query.Where(b => b.BorrowState == listQuery.State.Value);
        }
        if (listQuery.TitleId.HasValue)
            query = query.Where(b => b.PhysicalCopy != null && b.PhysicalCopy.TitleId == listQuery.TitleId.Value);
        if (listQuery.PhysicalCopyId.HasValue)
            query = query.Where(b => b.PhysicalCopyId == listQuery.PhysicalCopyId.Value);
        if (!string.IsNullOrWhiteSpace(listQuery.Search))
        {
            var search = listQuery.Search.Trim();
            query = query.Where(b =>
                (b.User != null && (b.User.Name.Contains(search) || b.User.Surname.Contains(search) || b.User.Email!.Contains(search))) ||
                (b.PhysicalCopy != null && b.PhysicalCopy.Title != null && b.PhysicalCopy.Title.TitleName.Contains(search)) ||
                (b.PhysicalCopy != null && b.PhysicalCopy.EvidenceIdentifier.ToString().Contains(search)));
        }

        var total = await query.CountAsync();
        var entities = await query
            .OrderByDescending(b => b.BorrowTimeStamp)
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();
        var items = entities.Select(ToListModel).ToList();
        return PageResult<BorrowListModel>.Create(items, total, listQuery);
    }

    public async Task<PageResult<BorrowListModel>> GetOverdueAsync(PageQueryModel listQuery)
    {
        var query = unitOfWork.GetRepository<BorrowEntity>().Get()
            .Include(b => b.User)
            .Include(b => b.PhysicalCopy).ThenInclude(c => c!.Title)
            .Where(b => b.BorrowState == BorrowState.Active && b.DueDate < DateTime.UtcNow)
            .AsQueryable();

        var total = await query.CountAsync();
        var entities = await query
            .OrderBy(b => b.DueDate)
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();
        var items = entities.Select(ToListModel).ToList();
        return PageResult<BorrowListModel>.Create(items, total, listQuery);
    }

    public async Task<BorrowDetailModel?> GetByIdAsync(Guid id)
    {
        
        var entity = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .Include(b => b.User)
            .Include(b => b.IssuedByEmployee)
            .Include(b => b.ReceivedByEmployee)
            .Include(b => b.PhysicalCopy).ThenInclude(c => c!.Title)
            .FirstOrDefaultAsync(b => b.Id == id);
        return entity is null ? null : Enrich(mapper.Map<BorrowDetailModel>(entity), entity);
    }

    public async Task<BorrowDetailModel> CreateAsync(BorrowCreateModel model, Guid issuedByEmployeeId)
    {
        
        if (model.DueDate <= DateTime.UtcNow)
            throw new DomainException("DueDate must be in the future.");

        var entity = new BorrowEntity
        {
            Id = Guid.NewGuid(),
            UserId = model.UserId,
            PhysicalCopyId = model.PhysicalCopyId,
            DueDate = model.DueDate,
            BorrowTimeStamp = DateTime.UtcNow,
            BorrowState = BorrowState.Active,
            ReturnState = ReturnState.NotReturned,
            IssuedByEmployeeId = issuedByEmployeeId,
        };

        // Mark copy as borrowed
        var copy = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .FirstOrDefaultAsync(c => c.Id == model.PhysicalCopyId)
            ?? throw new KeyNotFoundException($"PhysicalCopy {model.PhysicalCopyId} not found.");

        if (copy.State != PhysicalCopyState.Available)
            throw new DomainException($"PhysicalCopy {model.PhysicalCopyId} is not available for borrowing (current state: {copy.State}).");

        var userExists = await unitOfWork.GetUserManager().FindByIdAsync(model.UserId.ToString()) is not null;
        if (!userExists)
            throw new KeyNotFoundException($"User {model.UserId} not found.");

        copy.State = PhysicalCopyState.Borrowed;
        await unitOfWork.GetRepository<PhysicalCopyEntity>().UpdateAsync(copy);

        var created = await unitOfWork.GetRepository<BorrowEntity>().InsertAsync(entity);
        await unitOfWork.CommitAsync();
        return await GetByIdAsync(created.Id)
            ?? mapper.Map<BorrowDetailModel>(created);
    }

    public async Task<BorrowDetailModel> ReturnAsync(Guid borrowId, BorrowReturnModel model, Guid receivedByEmployeeId)
    {
        
        var entity = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .Include(b => b.PhysicalCopy)
            .FirstOrDefaultAsync(b => b.Id == borrowId)
            ?? throw new KeyNotFoundException($"Borrow {borrowId} not found.");

        if (entity.BorrowState != BorrowState.Active)
            throw new DomainException($"Borrow {borrowId} cannot be returned because it is already in state '{entity.BorrowState}'.");

        var returnedLate = DateTime.UtcNow.Date > entity.DueDate.Date;
        entity.BorrowState = BorrowState.Returned;
        entity.ReturnState = returnedLate ? ReturnState.ReturnedLate : ReturnState.ReturnedOnTime;
        entity.ReceivedByEmployeeId = receivedByEmployeeId;

        if (entity.PhysicalCopy is null)
            throw new KeyNotFoundException($"PhysicalCopy for borrow {borrowId} could not be loaded.");

        var requestedCopyState = model.PhysicalCopyState;
        if (requestedCopyState is null && model.ReturnState == ReturnState.ReturnedDamaged)
            requestedCopyState = PhysicalCopyState.Damaged;

        entity.PhysicalCopy.State = requestedCopyState is PhysicalCopyState.Damaged or PhysicalCopyState.Lost
            ? requestedCopyState.Value
            : PhysicalCopyState.Available;

        var updated = await unitOfWork.GetRepository<BorrowEntity>().UpdateAsync(entity,q=>q.Include(b => b.PhysicalCopy));
        await unitOfWork.CommitAsync();
        return await GetByIdAsync(updated.Id)
            ?? mapper.Map<BorrowDetailModel>(updated);
    }

    private BorrowListModel ToListModel(BorrowEntity entity)
    {
        var model = mapper.Map<BorrowListModel>(entity);
        model.UserName = entity.User is null ? null : $"{entity.User.Name} {entity.User.Surname}";
        model.UserEmail = entity.User?.Email;
        model.TitleName = entity.PhysicalCopy?.Title?.TitleName;
        model.CopyEvidenceIdentifier = entity.PhysicalCopy?.EvidenceIdentifier;
        model.PhysicalCopyState = entity.PhysicalCopy?.State;
        model.IsOverdue = entity.BorrowState == BorrowState.Active && entity.DueDate < DateTime.UtcNow;
        model.DaysOverdue = model.IsOverdue ? Math.Max(0, (DateTime.UtcNow.Date - entity.DueDate.Date).Days) : 0;
        model.ReturnedLate = entity.BorrowState == BorrowState.Returned && entity.ReturnState == ReturnState.ReturnedLate;
        return model;
    }

    private static BorrowDetailModel Enrich(BorrowDetailModel model, BorrowEntity entity)
    {
        model.UserName = entity.User is null ? null : $"{entity.User.Name} {entity.User.Surname}";
        model.UserEmail = entity.User?.Email;
        model.TitleName = entity.PhysicalCopy?.Title?.TitleName;
        model.CopyEvidenceIdentifier = entity.PhysicalCopy?.EvidenceIdentifier;
        model.PhysicalCopyState = entity.PhysicalCopy?.State;
        model.IsOverdue = entity.BorrowState == BorrowState.Active && entity.DueDate < DateTime.UtcNow;
        model.DaysOverdue = model.IsOverdue ? Math.Max(0, (DateTime.UtcNow.Date - entity.DueDate.Date).Days) : 0;
        model.ReturnedLate = entity.BorrowState == BorrowState.Returned && entity.ReturnState == ReturnState.ReturnedLate;
        return model;
    }
}
