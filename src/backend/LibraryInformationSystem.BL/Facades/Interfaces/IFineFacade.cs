using LibraryInformationSystem.BL.Models.Fine;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IFineFacade
{
    Task<IEnumerable<FineListModel>> GetAllAsync(Guid? userId = null, bool? paid = null);
    Task<FineDetailModel?> GetByIdAsync(Guid id);
    Task<FineDetailModel> CreateAsync(FineCreateModel model);
    Task<FineDetailModel> UpdateAsync(FineUpdateModel model);
    Task<FineDetailModel> PayAsync(Guid id);
    Task<FineDetailModel> WaiveAsync(Guid id, FineWaiveModel model);
}
