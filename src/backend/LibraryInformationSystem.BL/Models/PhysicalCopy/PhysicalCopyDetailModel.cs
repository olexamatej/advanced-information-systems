using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.PhysicalCopy;

public class PhysicalCopyDetailModel
{
    public Guid Id { get; set; }
    public Guid EvidenceIdentifier { get; set; }
    public DateTime PurchaseDate { get; set; }
    public PhysicalCopyState State { get; set; }
    public Guid TitleId { get; set; }
    public string? TitleName { get; set; }
}
