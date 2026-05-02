using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Fine;

public class FineListQueryModel : PageQueryModel
{
    public string? Search { get; set; }
    public Guid? UserId { get; set; }
    public Guid? BorrowId { get; set; }
    public bool? Paid { get; set; }
    public FineType? Type { get; set; }
}
