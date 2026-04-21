using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Fine;

public class FineCreateModel
{
    public Guid BorrowId { get; set; }
    public double Amount { get; set; }
    public FineType FineType { get; set; }
    public string? Description { get; set; }
}
