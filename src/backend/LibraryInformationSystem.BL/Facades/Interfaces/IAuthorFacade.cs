using LibraryInformationSystem.BL.Models.Author;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IAuthorFacade
{
    Task<IEnumerable<AuthorListModel>> GetAllAsync();
    Task<AuthorDetailModel?> GetByIdAsync(Guid id);
    Task<AuthorDetailModel> CreateAsync(AuthorCreateModel model);
    Task<AuthorDetailModel> UpdateAsync(AuthorUpdateModel model);
    Task DeleteAsync(Guid id);
}
