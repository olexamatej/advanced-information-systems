using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.PhysicalCopy;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class PhysicalCopyFacade(IUnitOfWork unitOfWork, IMapper mapper) : IPhysicalCopyFacade
{
    public async Task<PageResult<PhysicalCopyListModel>> GetAllAsync(PhysicalCopyListQueryModel listQuery)
    {
        if(listQuery.TitleId is not null)
        {
            var titleExists = await unitOfWork.GetRepository<TitleEntity>().Get()
                .AnyAsync(t => t.Id == listQuery.TitleId.Value);
            if (!titleExists)
                throw new KeyNotFoundException($"Title {listQuery.TitleId.Value} not found.");
        }

        var query = unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .Include(c => c.Title)
            .AsQueryable();

        if (listQuery.TitleId.HasValue)
            query = query.Where(c => c.TitleId == listQuery.TitleId.Value);
        if (listQuery.EvidenceIdentifier.HasValue)
            query = query.Where(c => c.EvidenceIdentifier == listQuery.EvidenceIdentifier.Value);
        if (listQuery.AvailableOnly == true)
            query = query.Where(c => c.State == PhysicalCopyState.Available || c.State == PhysicalCopyState.Reserved);
        if (listQuery.State.HasValue)
            query = query.Where(c => c.State == listQuery.State.Value);
        if (!string.IsNullOrWhiteSpace(listQuery.Search))
        {
            var search = listQuery.Search.Trim();
            query = query.Where(c =>
                c.EvidenceIdentifier.ToString().Contains(search) ||
                (c.Title != null && c.Title.TitleName.Contains(search)));
        }

        var total = await query.CountAsync();
        var entities = await query
            .OrderBy(c => c.Title != null ? c.Title.TitleName : string.Empty)
            .ThenBy(c => c.EvidenceIdentifier)
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();
        var items = entities.Select(mapper.Map<PhysicalCopyListModel>).ToList();
        return PageResult<PhysicalCopyListModel>.Create(items, total, listQuery);
    }

    public async Task<PhysicalCopyDetailModel?> GetByIdAsync(Guid id)
    {
        
        var entity = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .Include(c => c.Title)
            .FirstOrDefaultAsync(c => c.Id == id);
        return entity is null ? null : mapper.Map<PhysicalCopyDetailModel>(entity);
    }

    public async Task<PhysicalCopyDetailModel> CreateAsync(PhysicalCopyCreateModel model)
    {
        var titleExists = await unitOfWork.GetRepository<TitleEntity>().Get()
            .AnyAsync(t => t.Id == model.TitleId);
        if (!titleExists)
            throw new KeyNotFoundException($"Title {model.TitleId} not found.");

        var entity = new PhysicalCopyEntity
        {
            Id = Guid.NewGuid(),
            EvidenceIdentifier = Guid.NewGuid(),
            TitleId = model.TitleId,
            PurchaseDate = model.PurchaseDate,
            State = model.State,
        };
        var created = await unitOfWork.GetRepository<PhysicalCopyEntity>().InsertAsync(entity);
        await unitOfWork.CommitAsync();
        return mapper.Map<PhysicalCopyDetailModel>(created);
    }

    public async Task<PhysicalCopyDetailModel> UpdateAsync(PhysicalCopyUpdateModel model)
    {
        
        var existing = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get(true)
            .FirstOrDefaultAsync(c => c.Id == model.Id)
            ?? throw new KeyNotFoundException($"PhysicalCopy {model.Id} not found.");

        existing.State = model.State;
        await ReservationRules.ReconcileReservedCopiesAsync(unitOfWork, existing.TitleId);
        await unitOfWork.CommitAsync();
        return mapper.Map<PhysicalCopyDetailModel>(existing);
    }

    public async Task DeleteAsync(Guid id)
    {
        var hasActiveBorrows = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .AnyAsync(b => b.PhysicalCopyId == id && b.BorrowState == BorrowState.Active);
        if (hasActiveBorrows)
            throw new DomainException($"Cannot delete physical copy {id} because it has active borrows.");

        await unitOfWork.GetRepository<PhysicalCopyEntity>().DeleteAsync(id);
        await unitOfWork.CommitAsync();
    }
}
