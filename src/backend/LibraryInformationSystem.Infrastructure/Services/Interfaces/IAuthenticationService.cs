using LibraryInformationSystem.DAL.Entities;

namespace LibraryInformationSystem.Infrastructure.Services.Interfaces;

public interface IAuthenticationService
{
    Task<UserEntity?> LoginAsync(string email, string password, bool rememberMe);
    Task<UserEntity> RegisterAsync(UserEntity user, string password);
    
    Task LogoutAsync();
}