namespace LibraryInformationSystem.BL.Models.Borrow;

public class BorrowCreateModel
{
    public Guid UserId { get; set; }
    public Guid PhysicalCopyId { get; set; }
    public DateTime DueDate { get; set; }
}
