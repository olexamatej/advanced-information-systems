using LibraryInformationSystem.BL.Models.PhysicalCopy;
using LibraryInformationSystem.BL.Models.User;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Borrow;

public class BorrowDetailModel
{
    public Guid Id { get; set; }
    public DateTime BorrowTimeStamp { get; set; }
    public DateTime DueDate { get; set; }
    public BorrowState BorrowState { get; set; }
    public ReturnState ReturnState { get; set; }

    public UserListModel? User { get; set; }
    public UserListModel? IssuedByEmployee { get; set; }
    public UserListModel? ReceivedByEmployee { get; set; }
    public PhysicalCopyDetailModel? PhysicalCopy { get; set; }
}
