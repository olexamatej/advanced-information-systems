using LibraryInformationSystem.BL.Models.Borrow;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IBorrowFacade
{
    Task<IEnumerable<BorrowListModel>> GetAllAsync(Guid? userId = null, BorrowState? state = null);
    Task<IEnumerable<BorrowListModel>> GetOverdueAsync();
    Task<BorrowDetailModel?> GetByIdAsync(Guid id);
    Task<BorrowDetailModel> CreateAsync(BorrowCreateModel model, Guid issuedByEmployeeId);
    Task<BorrowDetailModel> ReturnAsync(Guid borrowId, BorrowReturnModel model, Guid receivedByEmployeeId);
}
