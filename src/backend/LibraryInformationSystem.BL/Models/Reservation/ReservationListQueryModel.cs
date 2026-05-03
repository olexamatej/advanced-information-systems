using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Reservation;

public class ReservationListQueryModel : PageQueryModel
{
    public Guid? UserId { get; set; }
    public Guid? TitleId { get; set; }
    public ReservationState? State { get; set; }
}
