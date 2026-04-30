namespace LibraryInformationSystem.Infrastructure.Services.Interfaces;

public interface IEmailSender
{
    Task SendPasswordResetEmailAsync(string recipientEmail, string recipientName, string resetUrl);
}
