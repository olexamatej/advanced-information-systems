using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Auth;

public class LoginModel
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; set; }

    [Required, MaxLength(128)]
    public required string Password { get; set; }

    public bool RememberMe { get; set; }
}
