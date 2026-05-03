using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Borrow;

public class BorrowCreateModel
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    public Guid PhysicalCopyId { get; set; }

    [Required]
    public DateTime DueDate { get; set; }
}
