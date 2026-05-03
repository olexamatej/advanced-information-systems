using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.PhysicalCopy;

public class PhysicalCopyListQueryModel : PageQueryModel
{
    public Guid? TitleId { get; set; }
    public Guid? EvidenceIdentifier { get; set; }
    public bool? AvailableOnly { get; set; }
    public PhysicalCopyState? State { get; set; }
    public string? Search { get; set; }
}
