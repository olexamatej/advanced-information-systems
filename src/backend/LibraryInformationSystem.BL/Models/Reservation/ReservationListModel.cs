using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Reservation;

public class ReservationListModel
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid TitleId { get; set; }
    public string? TitleName { get; set; }
    public string? UserName { get; set; }
    public string? UserEmail { get; set; }
    public DateTime ReservationTimeStamp { get; set; }
    public ReservationState State { get; set; }
    public DateTime? ExpiryDate { get; set; }
}
