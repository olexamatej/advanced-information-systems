using LibraryInformationSystem.BL.Models.Title;
using LibraryInformationSystem.BL.Models.User;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Reservation;

public class ReservationDetailModel
{
    public Guid Id { get; set; }
    public DateTime ReservationTimeStamp { get; set; }
    public ReservationState State { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public int QueuePosition { get; set; }

    public UserListModel? User { get; set; }
    public TitleListModel? Title { get; set; }
}
