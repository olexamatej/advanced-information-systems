using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Borrow;

public class BorrowListModel
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid PhysicalCopyId { get; set; }
    public Guid IssuedByEmployeeId { get; set; }
    public Guid? ReceivedByEmployeeId { get; set; }
    public DateTime BorrowTimeStamp { get; set; }
    public DateTime DueDate { get; set; }
    public BorrowState BorrowState { get; set; }
    public ReturnState ReturnState { get; set; }
    public string? UserName { get; set; }
    public string? UserEmail { get; set; }
    public string? TitleName { get; set; }
    public Guid? CopyEvidenceIdentifier { get; set; }
    public PhysicalCopyState? PhysicalCopyState { get; set; }
    public bool IsOverdue { get; set; }
    public int DaysOverdue { get; set; }
    public bool ReturnedLate { get; set; }
}
