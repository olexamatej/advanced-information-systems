using System.Text;
using System.Net.Mail;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Auth;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.BL.Models.User;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;
using MapsterMapper;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Logging;

namespace LibraryInformationSystem.BL.Facades;

public class AuthFacade(
    IUnitOfWork unitOfWork,
    IAuthenticationService authenticationService,
    IEmailSender emailSender,
    IPasswordResetLinkFactory passwordResetLinkFactory,
    ILogger<AuthFacade> logger,
    IMapper mapper) : IAuthFacade
{
    public async Task<UserDetailModel> LoginAsync(LoginModel model)
    {
        var user = await authenticationService.LoginAsync(model.Email, model.Password, model.RememberMe);

        if (user is null)
            throw new UnauthorizedAccessException();

        var detail = mapper.Map<UserDetailModel>(user);

        detail.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();

        return detail;
    }

    public async Task<UserDetailModel> RegisterAsync(RegisterModel model)
    {
        var user = new UserEntity
        {
            Name = model.Name,
            Surname = model.Surname,
            Email = model.Email,
            UserName = model.Email,
        };

        var created = await authenticationService.RegisterAsync(user, model.Password);

        await authenticationService.LoginAsync(model.Email, model.Password, false);

        var detail = mapper.Map<UserDetailModel>(created);
        detail.Roles = new List<string>();

        return detail;
    }

    public async Task LogoutAsync()
        => await authenticationService.LogoutAsync();

    public async Task<UserDetailModel?> GetMeAsync(Guid userId)
    {
        var user = await unitOfWork.GetUserManager().FindByIdAsync(userId.ToString());
        if (user is null) return null;

        var detail = mapper.Map<UserDetailModel>(user);
        detail.Roles = (await unitOfWork.GetUserManager().GetRolesAsync(user)).ToList();
        return detail;
    }

    public async Task ForgotPasswordAsync(ForgotPasswordModel model)
    {
        var user = await unitOfWork.GetUserManager().FindByEmailAsync(model.Email);

        // Silently succeed if the user doesn't exist to avoid email enumeration.
        if (user is null) return;

        try
        {
            var token = await unitOfWork.GetUserManager().GeneratePasswordResetTokenAsync(user);
            var resetUrl = passwordResetLinkFactory.CreateResetUrl(user.Email!, token);
            var displayName = $"{user.Name} {user.Surname}".Trim();

            await emailSender.SendPasswordResetEmailAsync(user.Email!, displayName, resetUrl);
        }
        catch (SmtpException ex)
        {
            logger.LogError(ex, "Failed to send password reset email to {Email}.", user.Email);
            throw new DomainException(["Unable to process the password reset request."]);
        }
        catch (UriFormatException ex)
        {
            logger.LogError(ex, "Failed to create password reset URL for {Email}.", user.Email);
            throw new DomainException(["Unable to process the password reset request."]);
        }
        catch (FormatException ex)
        {
            logger.LogError(ex, "Invalid password reset email configuration for {Email}.", user.Email);
            throw new DomainException(["Unable to process the password reset request."]);
        }
    }

    public async Task ResetPasswordAsync(ResetPasswordModel model)
    {
        var userManager = unitOfWork.GetUserManager();
        var user = await userManager.FindByEmailAsync(model.Email);

        if (user is null)
            throw new DomainException(["Invalid or expired password reset link."]);

        string decodedToken;
        try
        {
            decodedToken = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(model.Token));
        }
        catch (Exception)
        {
            throw new DomainException(["Invalid or expired password reset link."]);
        }

        var result = await userManager.ResetPasswordAsync(user, decodedToken, model.NewPassword);
        if (!result.Succeeded)
            throw new DomainException(result.Errors.Select(error => error.Description));

        await unitOfWork.CommitAsync();
    }
}
