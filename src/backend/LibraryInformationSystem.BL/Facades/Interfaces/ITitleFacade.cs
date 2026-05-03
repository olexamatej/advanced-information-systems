using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.Title;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface ITitleFacade
{
    Task<PageResult<TitleListModel>> GetAllAsync(TitleListQueryModel query);
    Task<TitleDetailModel?> GetByIdAsync(Guid id);
    Task<TitleAvailabilityModel?> GetAvailabilityAsync(Guid id);
    Task<TitleDetailModel> CreateAsync(TitleCreateModel model);
    Task<TitleDetailModel> UpdateAsync(TitleUpdateModel model);
    Task DeleteAsync(Guid id);
}
