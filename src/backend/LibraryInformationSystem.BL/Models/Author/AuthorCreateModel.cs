using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Author;

public class AuthorCreateModel
{
    [Required, MaxLength(50)]
    public required string Name { get; set; }

    [Required, MaxLength(50)]
    public required string Surname { get; set; }
}
