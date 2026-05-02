using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Auth;

public class ResetPasswordModel
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; set; }

    [Required]
    public required string Token { get; set; }

    [Required, MinLength(8), MaxLength(128)]
    public required string NewPassword { get; set; }
}
