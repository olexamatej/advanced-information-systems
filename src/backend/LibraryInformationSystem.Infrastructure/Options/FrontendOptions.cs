namespace LibraryInformationSystem.Infrastructure.Options;

public class FrontendOptions
{
    public string Origin { get; set; } = "http://localhost:3000";
    public string? PublicUrl { get; set; }
    public string PasswordResetPath { get; set; } = "/reset-password";
}
