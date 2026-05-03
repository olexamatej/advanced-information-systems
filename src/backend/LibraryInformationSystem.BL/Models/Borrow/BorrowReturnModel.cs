using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Borrow;

public class BorrowReturnModel
{
    public ReturnState? ReturnState { get; set; }
    public PhysicalCopyState? PhysicalCopyState { get; set; }
}
