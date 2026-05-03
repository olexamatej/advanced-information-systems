using System.ComponentModel.DataAnnotations;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.PhysicalCopy;

public class PhysicalCopyCreateModel
{
    [Required]
    public Guid TitleId { get; set; }

    [Required]
    public DateTime PurchaseDate { get; set; }

    [Required]
    public PhysicalCopyState State { get; set; } = PhysicalCopyState.Available;
}
