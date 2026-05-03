using LibraryInformationSystem.BL.Models.Borrow;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IBorrowFacade
{
    Task<PageResult<BorrowListModel>> GetAllAsync(BorrowListQueryModel query);
    Task<PageResult<BorrowListModel>> GetOverdueAsync(PageQueryModel query);
    Task<BorrowDetailModel?> GetByIdAsync(Guid id);
    Task<BorrowDetailModel> CreateAsync(BorrowCreateModel model, Guid issuedByEmployeeId);
    Task<BorrowDetailModel> ReturnAsync(Guid borrowId, BorrowReturnModel model, Guid receivedByEmployeeId);
}
