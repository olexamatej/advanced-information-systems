using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Borrow;

public class BorrowListQueryModel : PageQueryModel
{
    public string? Search { get; set; }
    public Guid? UserId { get; set; }
    public Guid? TitleId { get; set; }
    public Guid? PhysicalCopyId { get; set; }
    public BorrowState? State { get; set; }
}
