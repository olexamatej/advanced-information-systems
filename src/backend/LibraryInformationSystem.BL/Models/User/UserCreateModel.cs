using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.User;

public class UserCreateModel
{
    [Required, MaxLength(50)]
    public required string Name { get; set; }

    [Required, MaxLength(50)]
    public required string Surname { get; set; }

    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; set; }

    [Required, MinLength(8), MaxLength(128)]
    public required string Password { get; set; }
}
