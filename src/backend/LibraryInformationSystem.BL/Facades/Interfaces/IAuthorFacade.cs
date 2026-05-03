using LibraryInformationSystem.BL.Models.Author;
using LibraryInformationSystem.BL.Models.Common;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IAuthorFacade
{
    Task<PageResult<AuthorListModel>> GetAllAsync(PageQueryModel query);
    Task<AuthorDetailModel?> GetByIdAsync(Guid id);
    Task<AuthorDetailModel> CreateAsync(AuthorCreateModel model);
    Task<AuthorDetailModel> UpdateAsync(AuthorUpdateModel model);
    Task DeleteAsync(Guid id);
}
