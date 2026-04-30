using System.Net;
using System.Net.Mail;
using System.Text.Encodings.Web;
using LibraryInformationSystem.Infrastructure.Options;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace LibraryInformationSystem.Infrastructure.Services;

public class SmtpEmailSender(
    IOptions<EmailOptions> emailOptions,
    ILogger<SmtpEmailSender> logger) : IEmailSender
{
    private static readonly HtmlEncoder HtmlEncoder = HtmlEncoder.Default;

    public async Task SendPasswordResetEmailAsync(string recipientEmail, string recipientName, string resetUrl)
    {
        var options = emailOptions.Value;

        if (string.IsNullOrWhiteSpace(options.Host) || string.IsNullOrWhiteSpace(options.SenderEmail))
        {
            logger.LogWarning(
                "SMTP is not configured. Password reset link for {Email}: {ResetUrl}",
                recipientEmail,
                resetUrl);
            return;
        }

        var safeName = HtmlEncoder.Encode(string.IsNullOrWhiteSpace(recipientName) ? "there" : recipientName);
        var safeUrl = HtmlEncoder.Encode(resetUrl);

        using var message = new MailMessage
        {
            From = new MailAddress(options.SenderEmail, options.SenderName),
            Subject = "Reset your library account password",
            Body =
                $"Hello {recipientName},\n\n" +
                "We received a request to reset the password for your library account.\n\n" +
                "Open this temporary link to choose a new password:\n" +
                $"{resetUrl}\n\n" +
                "If you did not request this change, you can safely ignore this email.\n",
            IsBodyHtml = true,
            BodyEncoding = System.Text.Encoding.UTF8,
        };

        message.Body = $"""
            <html>
              <body style="margin:0;padding:24px;background-color:#f6f4ee;font-family:Arial,sans-serif;color:#2d3a31;">
                <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6e2da;border-radius:18px;padding:32px;">
                  <h1 style="margin:0 0 16px;font-size:28px;color:#2d3a31;">Reset your password</h1>
                  <p style="margin:0 0 16px;line-height:1.6;">Hello {safeName},</p>
                  <p style="margin:0 0 16px;line-height:1.6;">
                    We received a request to reset the password for your library account.
                  </p>
                  <p style="margin:0 0 24px;line-height:1.6;">
                    Use the button below to choose a new password.
                  </p>
                  <p style="margin:0 0 24px;">
                    <a href="{safeUrl}" style="display:inline-block;padding:14px 22px;background:#2d3a31;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:bold;letter-spacing:0.08em;text-transform:uppercase;">
                      Reset Password
                    </a>
                  </p>
                  <p style="margin:0 0 12px;line-height:1.6;">
                    If the button does not work, open this link:
                  </p>
                  <p style="margin:0 0 24px;line-height:1.6;word-break:break-all;">
                    <a href="{safeUrl}" style="color:#8c9a84;">{safeUrl}</a>
                  </p>
                  <p style="margin:0;line-height:1.6;color:#6f685c;">
                    If you did not request this change, you can safely ignore this email.
                  </p>
                </div>
              </body>
            </html>
            """;

        message.To.Add(recipientEmail);

        using var smtpClient = new SmtpClient(options.Host, options.Port)
        {
            EnableSsl = options.UseSsl,
        };

        if (!string.IsNullOrWhiteSpace(options.Username))
        {
            smtpClient.Credentials = new NetworkCredential(options.Username, options.Password);
        }

        await smtpClient.SendMailAsync(message);
    }
}
