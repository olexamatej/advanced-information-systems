using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.Fine;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class FineFacade(IUnitOfWork unitOfWork, IMapper mapper) : IFineFacade
{
    public async Task<PageResult<FineListModel>> GetAllAsync(FineListQueryModel listQuery)
    {
        var query = unitOfWork.GetRepository<FineEntity>().Get()
            .Include(f => f.User)
            .Include(f => f.Borrow).ThenInclude(b => b!.PhysicalCopy).ThenInclude(c => c!.Title)
            .AsQueryable();

        if (listQuery.UserId.HasValue)
            query = query.Where(f => f.UserId == listQuery.UserId.Value);
        if (listQuery.BorrowId.HasValue)
            query = query.Where(f => f.BorrowId == listQuery.BorrowId.Value);
        if (listQuery.Paid.HasValue)
            query = query.Where(f => f.Paid == listQuery.Paid.Value);
        if (listQuery.Type.HasValue)
            query = query.Where(f => f.FineType == listQuery.Type.Value);
        if (!string.IsNullOrWhiteSpace(listQuery.Search))
        {
            var search = listQuery.Search.Trim();
            query = query.Where(f =>
                (f.User != null && (f.User.Name.Contains(search) || f.User.Surname.Contains(search) || f.User.Email!.Contains(search))) ||
                (f.Description != null && f.Description.Contains(search)) ||
                (f.Borrow != null && f.Borrow.PhysicalCopy != null && f.Borrow.PhysicalCopy.Title != null && f.Borrow.PhysicalCopy.Title.TitleName.Contains(search)));
        }

        var total = await query.CountAsync();
        var entities = await query
            .OrderBy(f => f.Paid)
            .ThenByDescending(f => f.Id)
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();
        var items = entities.Select(ToListModel).ToList();
        return PageResult<FineListModel>.Create(items, total, listQuery);
    }

    public async Task<double> GetUnpaidAmountAsync(Guid userId)
        => await unitOfWork.GetRepository<FineEntity>().Get()
            .Where(f => f.UserId == userId && !f.Paid)
            .SumAsync(f => (double?)f.Amount) ?? 0;

    public async Task<IReadOnlyCollection<FineListModel>> GetUnpaidAsync(Guid userId, IReadOnlyCollection<Guid>? fineIds = null)
    {
        var query = unitOfWork.GetRepository<FineEntity>().Get()
            .Include(f => f.User)
            .Include(f => f.Borrow).ThenInclude(b => b!.PhysicalCopy).ThenInclude(c => c!.Title)
            .Where(f => f.UserId == userId && !f.Paid);

        if (fineIds is { Count: > 0 })
            query = query.Where(f => fineIds.Contains(f.Id));

        var entities = await query.ToListAsync();
        return entities.Select(ToListModel).ToList();
    }

    public async Task<FineDetailModel?> GetByIdAsync(Guid id)
    {
        var entity = await unitOfWork.GetRepository<FineEntity>().Get()
            .Include(f => f.User)
            .Include(f => f.Borrow).ThenInclude(b => b!.PhysicalCopy).ThenInclude(c => c!.Title)
            .FirstOrDefaultAsync(f => f.Id == id);
        return entity is null ? null : ToDetailModel(entity);
    }

    public async Task<FineDetailModel> CreateAsync(FineCreateModel model)
    {

        // Resolve userId from the borrow
        var borrow = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .FirstOrDefaultAsync(b => b.Id == model.BorrowId)
            ?? throw new KeyNotFoundException($"Borrow {model.BorrowId} not found.");

        var entity = new FineEntity
        {
            Id = Guid.NewGuid(),
            BorrowId = model.BorrowId,
            UserId = borrow.UserId,
            Amount = model.Amount,
            FineType = model.FineType,
            Description = model.Description,
            Paid = false,
        };

        var created = await unitOfWork.GetRepository<FineEntity>().InsertAsync(entity);
        await unitOfWork.CommitAsync();
        return await GetByIdAsync(created.Id)
            ?? mapper.Map<FineDetailModel>(created);
    }

    public async Task<FineDetailModel> UpdateAsync(FineUpdateModel model)
    {
        var entity = await unitOfWork.GetRepository<FineEntity>().Get()
            .FirstOrDefaultAsync(f => f.Id == model.Id)
            ?? throw new KeyNotFoundException($"Fine {model.Id} not found.");

        entity.Amount = model.Amount;
        entity.Description = model.Description;

        var updated = await unitOfWork.GetRepository<FineEntity>().UpdateAsync(entity);
        await unitOfWork.CommitAsync();
        return await GetByIdAsync(updated.Id)
            ?? mapper.Map<FineDetailModel>(updated);
    }

    public async Task<FineDetailModel> PayAsync(Guid id)
    {
        var entity = await unitOfWork.GetRepository<FineEntity>().Get()
            .FirstOrDefaultAsync(f => f.Id == id)
            ?? throw new KeyNotFoundException($"Fine {id} not found.");

        if (entity.Paid)
            throw new DomainException($"Fine {id} has already been paid.");

        entity.Paid = true;
        entity.PayDate = DateTime.UtcNow;
        var updated = await unitOfWork.GetRepository<FineEntity>().UpdateAsync(entity);
        await unitOfWork.CommitAsync();
        return await GetByIdAsync(updated.Id)
            ?? mapper.Map<FineDetailModel>(updated);
    }

    public async Task<FineDetailModel> WaiveAsync(Guid id, FineWaiveModel model)
    {
        var entity = await unitOfWork.GetRepository<FineEntity>().Get()
            .FirstOrDefaultAsync(f => f.Id == id)
            ?? throw new KeyNotFoundException($"Fine {id} not found.");

        if (entity.Paid)
            throw new DomainException($"Fine {id} has already been paid and cannot be waived.");

        entity.Paid = true;
        entity.PayDate = DateTime.UtcNow;
        entity.Description = string.IsNullOrWhiteSpace(model.Reason)
            ? entity.Description
            : $"[Waived] {model.Reason}";

        var updated = await unitOfWork.GetRepository<FineEntity>().UpdateAsync(entity);
        await unitOfWork.CommitAsync();
        return await GetByIdAsync(updated.Id)
            ?? mapper.Map<FineDetailModel>(updated);
    }

    private FineListModel ToListModel(FineEntity entity)
    {
        var model = mapper.Map<FineListModel>(entity);
        model.UserName = entity.User is null ? null : $"{entity.User.Name} {entity.User.Surname}";
        model.UserEmail = entity.User?.Email;
        model.TitleName = entity.Borrow?.PhysicalCopy?.Title?.TitleName;
        model.CopyEvidenceIdentifier = entity.Borrow?.PhysicalCopy?.EvidenceIdentifier;
        return model;
    }

    private FineDetailModel ToDetailModel(FineEntity entity)
    {
        var model = mapper.Map<FineDetailModel>(entity);
        model.TitleName = entity.Borrow?.PhysicalCopy?.Title?.TitleName;
        model.CopyEvidenceIdentifier = entity.Borrow?.PhysicalCopy?.EvidenceIdentifier;
        return model;
    }
}
