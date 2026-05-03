using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.PhysicalCopy;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IPhysicalCopyFacade
{
    Task<PageResult<PhysicalCopyListModel>> GetAllAsync(PhysicalCopyListQueryModel query);
    Task<PhysicalCopyDetailModel?> GetByIdAsync(Guid id);
    Task<PhysicalCopyDetailModel> CreateAsync(PhysicalCopyCreateModel model);
    Task<PhysicalCopyDetailModel> UpdateAsync(PhysicalCopyUpdateModel model);
    Task DeleteAsync(Guid id);
}
