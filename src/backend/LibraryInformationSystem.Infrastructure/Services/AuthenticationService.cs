using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace LibraryInformationSystem.Infrastructure.Services;

public class AuthenticationService(SignInManager<UserEntity> signInManager, IUnitOfWork unitOfWork) : IAuthenticationService
{
    public async Task<UserEntity?> LoginAsync(string email, string password, bool rememberMe)
    {
        var userManager = unitOfWork.GetUserManager();
        var user = await userManager.FindByEmailAsync(email);
        if (user == null) return null;

        if (user.UserBanned) return null;

        var result = await signInManager.CheckPasswordSignInAsync(user, password, lockoutOnFailure: true);
        if (!result.Succeeded) return null;

        await signInManager.SignInAsync(user, new Microsoft.AspNetCore.Authentication.AuthenticationProperties
        {
            IsPersistent = rememberMe,
            AllowRefresh = true,
            ExpiresUtc = rememberMe ? DateTimeOffset.UtcNow.AddDays(30) : null,
        });

        return user;
    }

    public async Task<UserEntity> RegisterAsync(UserEntity user, string password)
    {
        var userManager = unitOfWork.GetUserManager();
        var result = await userManager.CreateAsync(user, password);
        if (!result.Succeeded)
            throw new DomainException(result.Errors.Select(e => e.Description));

        await unitOfWork.CommitAsync();
        return user;
    }

    public Task LogoutAsync()
        => signInManager.SignOutAsync();
}
