using System.Net;
using LibraryInformationSystem.DAL.Seeds;
using Microsoft.AspNetCore.WebUtilities;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class AuthTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task Login_ValidCredentials_ReturnsOkWithUser()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = "alice@library.test",
            Password = TestingSeeds.DefaultPassword,
            RememberMe = false,
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("alice@library.test", body);
    }

    [Fact]
    public async Task Login_InvalidPassword_ReturnsNonSuccess()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = "alice@library.test",
            Password = "WrongPassword!",
            RememberMe = false,
        });

        Assert.False(res.IsSuccessStatusCode);
    }

    [Fact]
    public async Task Login_WithRememberMe_SetsPersistentCookie()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = "alice@library.test",
            Password = TestingSeeds.DefaultPassword,
            RememberMe = true,
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.True(res.Headers.TryGetValues("Set-Cookie", out var cookieValues));
        Assert.Contains(cookieValues, cookie =>
            cookie.Contains(".AspNetCore.Identity.Application=") &&
            (cookie.Contains("expires=", StringComparison.OrdinalIgnoreCase) ||
             cookie.Contains("max-age=", StringComparison.OrdinalIgnoreCase)));
    }

    [Fact]
    public async Task Login_WithoutRememberMe_DoesNotSetPersistentCookie()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = "alice@library.test",
            Password = TestingSeeds.DefaultPassword,
            RememberMe = false,
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.True(res.Headers.TryGetValues("Set-Cookie", out var cookieValues));
        Assert.Contains(cookieValues, cookie =>
            cookie.Contains(".AspNetCore.Identity.Application=") &&
            !cookie.Contains("expires=", StringComparison.OrdinalIgnoreCase) &&
            !cookie.Contains("max-age=", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task Register_NewUser_ReturnsOkWithUser()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/auth/register", new
        {
            Name = "Test",
            Surname = "User",
            Email = "newuser@library.test",
            Password = TestingSeeds.DefaultPassword,
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("newuser@library.test", body);
    }

    [Fact]
    public async Task Me_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Me_WithAuth_ReturnsCurrentUser()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("alice@library.test", body);
    }

    [Fact]
    public async Task Logout_WithAuth_Returns204()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsync("/api/auth/logout", null);

        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
    }

    [Fact]
    public async Task ForgotPassword_ExistingEmail_ReturnsAccepted()
    {
        var client = factory.CreateAnonymousClient();
        var emailSender = factory.GetEmailSender();
        emailSender.Clear();

        var res = await client.PostAsJsonAsync("/api/auth/forgot-password", new
        {
            Email = "alice@library.test",
        });

        Assert.Equal(HttpStatusCode.Accepted, res.StatusCode);
        var message = emailSender.LastMessage;
        Assert.NotNull(message);
        Assert.Equal("alice@library.test", message.RecipientEmail);
    }

    [Fact]
    public async Task Register_ThenLogin_ReturnsOk()
    {
        var client = factory.CreateAnonymousClient();
        const string email = "register.then.login@library.test";

        var registerRes = await client.PostAsJsonAsync("/api/auth/register", new
        {
            Name = "Register",
            Surname = "ThenLogin",
            Email = email,
            Password = TestingSeeds.DefaultPassword,
        });
        registerRes.EnsureSuccessStatusCode();

        var loginRes = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = email,
            Password = TestingSeeds.DefaultPassword,
            RememberMe = false,
        });

        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);
        var body = await loginRes.Content.ReadAsStringAsync();
        Assert.Contains(email, body);
    }

    [Fact]
    public async Task Register_DuplicateEmail_ReturnsError()
    {
        var client = factory.CreateAnonymousClient();

        var firstRes = await client.PostAsJsonAsync("/api/auth/register", new
        {
            Name = "First",
            Surname = "Duplicate",
            Email = "duplicate.email@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        firstRes.EnsureSuccessStatusCode();

        var secondRes = await client.PostAsJsonAsync("/api/auth/register", new
        {
            Name = "Second",
            Surname = "Duplicate",
            Email = "duplicate.email@library.test",
            Password = TestingSeeds.DefaultPassword,
        });

        Assert.False(secondRes.IsSuccessStatusCode);
    }

    [Fact]
    public async Task Logout_ThenMe_Returns401()
    {
        var client = await factory.LoginAsCustomerAsync();

        await client.PostAsync("/api/auth/logout", null);
        var meRes = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.Unauthorized, meRes.StatusCode);
    }

    [Fact]
    public async Task Register_ThenMe_ReturnsNewUser()
    {
        var client = factory.CreateAnonymousClient();
        const string email = "register.then.me@library.test";

        await client.PostAsJsonAsync("/api/auth/register", new
        {
            Name = "NewMe",
            Surname = "User",
            Email = email,
            Password = TestingSeeds.DefaultPassword,
        });

        var meRes = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.OK, meRes.StatusCode);
        var body = await meRes.Content.ReadAsStringAsync();
        Assert.Contains(email, body);
    }

    [Fact]
    public async Task Login_NonExistentEmail_ReturnsNonSuccess()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = "nonexistent@library.test",
            Password = TestingSeeds.DefaultPassword,
            RememberMe = false,
        });

        Assert.False(res.IsSuccessStatusCode);
    }

    [Fact]
    public async Task ForgotPassword_NonExistentEmail_ReturnsAccepted()
    {
        // Should not leak whether email exists or not
        var client = factory.CreateAnonymousClient();
        var emailSender = factory.GetEmailSender();
        emailSender.Clear();

        var res = await client.PostAsJsonAsync("/api/auth/forgot-password", new
        {
            Email = "nonexistent.forgot@library.test",
        });

        Assert.Equal(HttpStatusCode.Accepted, res.StatusCode);
        Assert.Null(emailSender.LastMessage);
    }

    [Fact]
    public async Task ResetPassword_WithValidToken_AllowsLoginWithNewPassword()
    {
        var client = factory.CreateAnonymousClient();
        var emailSender = factory.GetEmailSender();
        emailSender.Clear();

        var forgotRes = await client.PostAsJsonAsync("/api/auth/forgot-password", new
        {
            Email = "alice@library.test",
        });

        Assert.Equal(HttpStatusCode.Accepted, forgotRes.StatusCode);

        var message = Assert.IsType<PasswordResetEmailMessage>(emailSender.LastMessage);
        var uri = new Uri(message.ResetUrl);
        var query = QueryHelpers.ParseQuery(uri.Query);
        var email = Assert.Single(query["email"]);
        var token = Assert.Single(query["token"]);
        const string newPassword = "NewPassword123!";

        var resetRes = await client.PostAsJsonAsync("/api/auth/reset-password", new
        {
            Email = email,
            Token = token,
            NewPassword = newPassword,
        });

        Assert.Equal(HttpStatusCode.NoContent, resetRes.StatusCode);

        var loginRes = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = email,
            Password = newPassword,
            RememberMe = false,
        });

        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);
    }
}
