using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.Fine;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IFineFacade
{
    Task<PageResult<FineListModel>> GetAllAsync(FineListQueryModel query);
    Task<double> GetUnpaidAmountAsync(Guid userId);
    Task<IReadOnlyCollection<FineListModel>> GetUnpaidAsync(Guid userId, IReadOnlyCollection<Guid>? fineIds = null);
    Task<FineDetailModel?> GetByIdAsync(Guid id);
    Task<FineDetailModel> CreateAsync(FineCreateModel model);
    Task<FineDetailModel> UpdateAsync(FineUpdateModel model);
    Task<FineDetailModel> PayAsync(Guid id);
    Task<FineDetailModel> WaiveAsync(Guid id, FineWaiveModel model);
}
