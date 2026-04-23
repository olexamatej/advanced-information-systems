using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.PhysicalCopy;

public class PhysicalCopyCreateModel
{
    public Guid TitleId { get; set; }
    public DateTime PurchaseDate { get; set; }
    public PhysicalCopyState State { get; set; } = PhysicalCopyState.Available;
}
