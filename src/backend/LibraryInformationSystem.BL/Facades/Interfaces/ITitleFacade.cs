using LibraryInformationSystem.BL.Models.Title;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface ITitleFacade
{
    Task<IEnumerable<TitleListModel>> GetAllAsync(Genre? genre = null, string? search = null);
    Task<TitleDetailModel?> GetByIdAsync(Guid id);
    Task<TitleAvailabilityModel?> GetAvailabilityAsync(Guid id);
    Task<TitleDetailModel> CreateBookAsync(BookCreateModel model);
    Task<TitleDetailModel> CreateMagazineAsync(MagazineCreateModel model);
    Task<TitleDetailModel> UpdateAsync(TitleUpdateModel model);
    Task DeleteAsync(Guid id);
}
