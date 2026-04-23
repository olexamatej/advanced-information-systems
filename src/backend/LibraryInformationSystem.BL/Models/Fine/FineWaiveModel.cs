using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Fine;

public class FineWaiveModel
{
    [MaxLength(500)]
    public string? Reason { get; set; }
}
