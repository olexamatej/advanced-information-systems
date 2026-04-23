using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Auth;
using LibraryInformationSystem.BL.Models.User;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;
using MapsterMapper;

namespace LibraryInformationSystem.BL.Facades;

public class AuthFacade(
    IUnitOfWork unitOfWork,
    IAuthenticationService authenticationService,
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

        // Token generated but email sending is not yet implemented.
        _ = await unitOfWork.GetUserManager().GeneratePasswordResetTokenAsync(user);
    }
}
