using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Reservation;

public class ReservationCreateModel
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    public Guid TitleId { get; set; }
}
