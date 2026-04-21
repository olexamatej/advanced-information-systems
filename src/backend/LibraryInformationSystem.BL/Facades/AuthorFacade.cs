using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Author;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class AuthorFacade(IUnitOfWork unitOfWork, IMapper mapper) : IAuthorFacade
{
    public async Task<IEnumerable<AuthorListModel>> GetAllAsync()
    {
        var entities = await unitOfWork.GetRepository<AuthorEntity>().Get().ToListAsync();
        return entities.Select(mapper.Map<AuthorListModel>);
    }

    public async Task<AuthorDetailModel?> GetByIdAsync(Guid id)
    {
        var entity = await unitOfWork.GetRepository<AuthorEntity>().Get()
            .FirstOrDefaultAsync(a => a.Id == id);
        return entity is null ? null : mapper.Map<AuthorDetailModel>(entity);
    }

    public async Task<AuthorDetailModel> CreateAsync(AuthorCreateModel model)
    {
        var entity = mapper.Map<AuthorCreateModel,AuthorEntity>(model);
        entity.Id = Guid.NewGuid();
        var created = await unitOfWork.GetRepository<AuthorEntity>().InsertAsync(entity);
        await unitOfWork.CommitAsync();
        return mapper.Map<AuthorDetailModel>(created);
    }

    public async Task<AuthorDetailModel> UpdateAsync(AuthorUpdateModel model)
    {
        var entity = mapper.Map<AuthorEntity>(model);
        var updated = await unitOfWork.GetRepository<AuthorEntity>().UpdateAsync(entity);
        await unitOfWork.CommitAsync();
        return mapper.Map<AuthorDetailModel>(updated);
    }

    public async Task DeleteAsync(Guid id)
    {
        await unitOfWork.GetRepository<AuthorEntity>().DeleteAsync(id);
        await unitOfWork.CommitAsync();
    }
}
