using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.User;

public class UserUpdateModel
{
    public Guid Id { get; set; }

    [Required, MaxLength(50)]
    public required string Name { get; set; }

    [Required, MaxLength(50)]
    public required string Surname { get; set; }

    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; set; }
}
