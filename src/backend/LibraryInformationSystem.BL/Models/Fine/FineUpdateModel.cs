using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Fine;

public class FineUpdateModel
{
    public Guid Id { get; set; }

    [Range(0.01, double.MaxValue, ErrorMessage = "Amount must be greater than zero.")]
    public double Amount { get; set; }

    [MaxLength(500)]
    public string? Description { get; set; }
}
