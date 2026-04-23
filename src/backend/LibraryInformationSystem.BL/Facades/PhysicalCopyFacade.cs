using LibraryInformationSystem.BL.Facades.Interfaces;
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
    public async Task<IEnumerable<PhysicalCopyListModel>> GetAllAsync(Guid? titleId = null)
    {
        if(titleId is not null)
        {
            var titleExists = await unitOfWork.GetRepository<TitleEntity>().Get()
                .AnyAsync(t => t.Id == titleId.Value);
            if (!titleExists)
                throw new KeyNotFoundException($"Title {titleId.Value} not found.");
        }
        
        
        var query = unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .Include(c => c.Title)
            .AsQueryable();

        if (titleId.HasValue)
            query = query.Where(c => c.TitleId == titleId.Value);

        var entities = await query.ToListAsync();
        return entities.Select(mapper.Map<PhysicalCopyListModel>);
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
        
        var existing = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .FirstOrDefaultAsync(c => c.Id == model.Id)
            ?? throw new KeyNotFoundException($"PhysicalCopy {model.Id} not found.");

        existing.State = model.State;
        var updated = await unitOfWork.GetRepository<PhysicalCopyEntity>().UpdateAsync(existing);
        await unitOfWork.CommitAsync();
        return mapper.Map<PhysicalCopyDetailModel>(updated);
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
