using LibraryInformationSystem.BL.Models.PhysicalCopy;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IPhysicalCopyFacade
{
    Task<IEnumerable<PhysicalCopyListModel>> GetAllAsync(Guid? titleId = null);
    Task<PhysicalCopyDetailModel?> GetByIdAsync(Guid id);
    Task<PhysicalCopyDetailModel> CreateAsync(PhysicalCopyCreateModel model);
    Task<PhysicalCopyDetailModel> UpdateAsync(PhysicalCopyUpdateModel model);
    Task DeleteAsync(Guid id);
}
