using System.Security.Claims;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Auth;
using LibraryInformationSystem.BL.Models.User;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IAuthFacade facade) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<UserDetailModel>> Login([FromBody] LoginModel model)
    {
        var user = await facade.LoginAsync(model);
        return Ok(user);
    }

    [HttpPost("register")]
    public async Task<ActionResult<UserDetailModel>> Register([FromBody] RegisterModel model)
    {
        var user = await facade.RegisterAsync(model);
        return Ok(user);
    }

    [HttpPost("logout")]
    public async Task<ActionResult> Logout()
    {
        await facade.LogoutAsync();
        return NoContent();
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserDetailModel>> Me()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await facade.GetMeAsync(userId);
        return user is null ? NotFound() : Ok(user);
    }

    [HttpPost("forgot-password")]
    public async Task<ActionResult> ForgotPassword([FromBody] ForgotPasswordModel model)
    {
        await facade.ForgotPasswordAsync(model);
        return Accepted();
    }

    [HttpPost("reset-password")]
    public async Task<ActionResult> ResetPassword([FromBody] ResetPasswordModel model)
    {
        await facade.ResetPasswordAsync(model);
        return NoContent();
    }
}
