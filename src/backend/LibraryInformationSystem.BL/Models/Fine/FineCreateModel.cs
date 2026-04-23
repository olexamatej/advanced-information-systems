using System.ComponentModel.DataAnnotations;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Fine;

public class FineCreateModel
{
    [Required]
    public Guid BorrowId { get; set; }

    [Range(0.01, double.MaxValue, ErrorMessage = "Amount must be greater than zero.")]
    public double Amount { get; set; }

    public FineType FineType { get; set; }

    [MaxLength(500)]
    public string? Description { get; set; }
}
