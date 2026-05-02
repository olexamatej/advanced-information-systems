using LibraryInformationSystem.BL.Models.Auth;
using LibraryInformationSystem.BL.Models.User;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IAuthFacade
{
    Task<UserDetailModel> LoginAsync(LoginModel model);
    Task<UserDetailModel> RegisterAsync(RegisterModel model);
    Task LogoutAsync();
    Task<UserDetailModel?> GetMeAsync(Guid userId);
    Task ForgotPasswordAsync(ForgotPasswordModel model);
    Task ResetPasswordAsync(ResetPasswordModel model);
}
