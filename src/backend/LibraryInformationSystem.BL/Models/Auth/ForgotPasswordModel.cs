using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.Auth;

public class ForgotPasswordModel
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; set; }
}
