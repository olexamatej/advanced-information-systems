using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Fine;

public class FineListModel
{
    public Guid Id { get; set; }
    public Guid BorrowId { get; set; }
    public Guid UserId { get; set; }
    public double Amount { get; set; }
    public bool Paid { get; set; }
    public DateTime? PayDate { get; set; }
    public FineType FineType { get; set; }
    public string? Description { get; set; }
    public string? UserName { get; set; }
    public string? UserEmail { get; set; }
    public string? TitleName { get; set; }
    public Guid? CopyEvidenceIdentifier { get; set; }
}
