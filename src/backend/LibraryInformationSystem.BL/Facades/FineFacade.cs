using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Fine;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class FineFacade(IUnitOfWork unitOfWork, IMapper mapper) : IFineFacade
{
    public async Task<IEnumerable<FineListModel>> GetAllAsync(Guid? userId = null, bool? paid = null)
    {
        var query = unitOfWork.GetRepository<FineEntity>().Get().AsQueryable();

        if (userId.HasValue)
            query = query.Where(f => f.UserId == userId.Value);
        if (paid.HasValue)
            query = query.Where(f => f.Paid == paid.Value);

        var entities = await query.ToListAsync();
        return entities.Select(mapper.Map<FineListModel>);
    }

    public async Task<FineDetailModel?> GetByIdAsync(Guid id)
    {
        var entity = await unitOfWork.GetRepository<FineEntity>().Get()
            .Include(f => f.User)
            .FirstOrDefaultAsync(f => f.Id == id);
        return entity is null ? null : mapper.Map<FineDetailModel>(entity);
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
        return mapper.Map<FineDetailModel>(created);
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
        return mapper.Map<FineDetailModel>(updated);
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
        return mapper.Map<FineDetailModel>(updated);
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
        return mapper.Map<FineDetailModel>(updated);
    }
}
