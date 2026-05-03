using System.Net;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class UsersTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task GetAll_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/users");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithEmployee_ReturnsOkWithList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/users");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("\"items\":", body);
        Assert.Contains("\"total\":", body);
        Assert.Contains("alice@library.test", body);
    }

    [Fact]
    public async Task GetAll_SearchByName_ReturnsMatchingUsers()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/users?search=Alice");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("\"activeBorrows\":", body);
        Assert.Contains("\"unpaidFines\":", body);
        Assert.Contains("alice@library.test", body);
        Assert.DoesNotContain("carol@library.test", body);
    }

    [Fact]
    public async Task GetById_ExistingUser_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithEmployee_Returns403()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/users", new
        {
            Name = "New",
            Surname = "User",
            Email = "forbidden@library.test",
            Password = TestingSeeds.DefaultPassword,
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithAdmin_Returns201()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.PostAsJsonAsync("/api/users", new
        {
            Name = "Admin",
            Surname = "Created",
            Email = "admincreated@library.test",
            Password = TestingSeeds.DefaultPassword,
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Customer", body);
    }

    [Fact]
    public async Task Ban_WithAdmin_ReturnsOk()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.PostAsync($"/api/users/{TestingSeeds.UserCustomerId}/ban", null);

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("true", body);
    }

    [Fact]
    public async Task Unban_WithAdmin_ReturnsOk()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.PostAsync($"/api/users/{TestingSeeds.UserCustomerId}/unban", null);

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("false", body);
    }

    [Fact]
    public async Task GetUserBorrows_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}/borrows");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetUserFines_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}/fines");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetById_UnknownUser_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task GetUserReservations_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}/reservations");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Update_WithAdmin_PersistsChange()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var createRes = await adminClient.PostAsJsonAsync("/api/users", new
        {
            Name = "Before",
            Surname = "Update",
            Email = "beforeupdate@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var patchRes = await adminClient.PatchAsJsonAsync($"/api/users/{id}", new
        {
            Id = id,
            Name = "After",
            Surname = "Update",
            Email = "afterupdate@library.test",
        });

        Assert.Equal(HttpStatusCode.OK, patchRes.StatusCode);
        var body = await patchRes.Content.ReadAsStringAsync();
        Assert.Contains("After", body);
        Assert.DoesNotContain("Before", body);
    }

    [Fact]
    public async Task Update_TwiceDifferentNames_SecondNamePersists()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var createRes = await adminClient.PostAsJsonAsync("/api/users", new
        {
            Name = "Initial",
            Surname = "User",
            Email = "doubleupdate@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await adminClient.PatchAsJsonAsync($"/api/users/{id}", new
        {
            Id = id, Name = "SecondName", Surname = "User", Email = "doubleupdate@library.test",
        });
        var lastPatch = await adminClient.PatchAsJsonAsync($"/api/users/{id}", new
        {
            Id = id, Name = "ThirdName", Surname = "User", Email = "doubleupdate@library.test",
        });

        Assert.Equal(HttpStatusCode.OK, lastPatch.StatusCode);
        var body = await lastPatch.Content.ReadAsStringAsync();
        Assert.Contains("ThirdName", body);
        Assert.DoesNotContain("SecondName", body);
        Assert.DoesNotContain("Initial", body);
    }

    [Fact]
    public async Task Update_WithEmployee_Returns403()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PatchAsJsonAsync($"/api/users/{TestingSeeds.UserCustomerId}", new
        {
            Id = TestingSeeds.UserCustomerId,
            Name = "Hacked",
            Surname = "Smith",
            Email = "alice@library.test",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Ban_ThenGetById_ShowsBanned()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var createRes = await adminClient.PostAsJsonAsync("/api/users", new
        {
            Name = "Ban",
            Surname = "Target",
            Email = "bantarget@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await adminClient.PostAsync($"/api/users/{id}/ban", null);

        var getRes = await adminClient.GetAsync($"/api/users/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("\"userBanned\":true", body);
    }

    [Fact]
    public async Task Ban_ThenUnban_StatusTogglesCorrectly()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var createRes = await adminClient.PostAsJsonAsync("/api/users", new
        {
            Name = "Toggle",
            Surname = "Ban",
            Email = "toggleban@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var banRes = await adminClient.PostAsync($"/api/users/{id}/ban", null);
        Assert.Equal(HttpStatusCode.OK, banRes.StatusCode);
        Assert.Contains("\"userBanned\":true", await banRes.Content.ReadAsStringAsync());

        var unbanRes = await adminClient.PostAsync($"/api/users/{id}/unban", null);
        Assert.Equal(HttpStatusCode.OK, unbanRes.StatusCode);
        Assert.Contains("\"userBanned\":false", await unbanRes.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task Create_ThenGetById_ReturnsCreatedUser()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var createRes = await adminClient.PostAsJsonAsync("/api/users", new
        {
            Name = "Verify",
            Surname = "Created",
            Email = "verifycreated@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await adminClient.GetAsync($"/api/users/{id}");

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("verifycreated@library.test", body);
        Assert.Contains("Verify", body);
    }

    [Fact]
    public async Task UpdateRole_WithAdmin_Returns200()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var createRes = await adminClient.PostAsJsonAsync("/api/users", new
        {
            Name = "Role",
            Surname = "Update",
            Email = "roleupdate@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var rolesRes = await adminClient.PutAsJsonAsync($"/api/users/{id}/roles", new
        {
            UserId = id,
            Role = "Employee",
        });

        Assert.Equal(HttpStatusCode.OK, rolesRes.StatusCode);
        var body = await rolesRes.Content.ReadAsStringAsync();
        Assert.Contains("Employee", body);
    }

    [Fact]
    public async Task UpdateRole_WithEmployee_Returns403()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PutAsJsonAsync($"/api/users/{TestingSeeds.UserCustomerId}/roles", new
        {
            UserId = TestingSeeds.UserCustomerId,
            Role = "Admin",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/users");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task GetById_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Ban_WithEmployee_Returns403()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsync($"/api/users/{TestingSeeds.UserCustomerId}/ban", null);

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Unban_WithEmployee_Returns403()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsync($"/api/users/{TestingSeeds.UserCustomerId}/unban", null);

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Ban_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsync($"/api/users/{TestingSeeds.UserCustomerId}/ban", null);

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task UpdateRole_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PutAsJsonAsync($"/api/users/{TestingSeeds.UserCustomerId}/roles", new
        {
            UserId = TestingSeeds.UserCustomerId,
            Role = "Admin",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetUserBorrows_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}/borrows");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetUserBorrows_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}/borrows");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetUserFines_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}/fines");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetUserReservations_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/users/{TestingSeeds.UserCustomerId}/reservations");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task Ban_NonExistentUser_ReturnsNonSuccess()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var res = await adminClient.PostAsync($"/api/users/{Guid.NewGuid()}/ban", null);

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Unban_NonExistentUser_ReturnsNonSuccess()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var res = await adminClient.PostAsync($"/api/users/{Guid.NewGuid()}/unban", null);

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_NonExistentUser_ReturnsNonSuccess()
    {
        var adminClient = await factory.LoginAsAdminAsync();
        var nonExistentId = Guid.NewGuid();

        var res = await adminClient.PatchAsJsonAsync($"/api/users/{nonExistentId}", new
        {
            Id = nonExistentId,
            Name = "Ghost",
            Surname = "User",
            Email = "ghost@library.test",
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task UpdateRole_NonExistentUser_ReturnsNonSuccess()
    {
        var adminClient = await factory.LoginAsAdminAsync();
        var nonExistentId = Guid.NewGuid();

        var res = await adminClient.PutAsJsonAsync($"/api/users/{nonExistentId}/roles", new
        {
            UserId = nonExistentId,
            Role = "Customer",
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task GetUserBorrows_NonExistentUser_DoesNotReturn500()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{Guid.NewGuid()}/borrows");

        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task GetUserFines_NonExistentUser_DoesNotReturn500()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{Guid.NewGuid()}/fines");

        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task GetUserReservations_NonExistentUser_DoesNotReturn500()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/users/{Guid.NewGuid()}/reservations");

        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_IdMismatch_Returns400()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var res = await adminClient.PatchAsJsonAsync($"/api/users/{TestingSeeds.UserCustomerId}", new
        {
            Id = Guid.NewGuid(),
            Name = "Mismatch",
            Surname = "Test",
            Email = "mismatch@library.test",
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task UpdateRole_IdMismatch_Returns400()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var res = await adminClient.PutAsJsonAsync($"/api/users/{TestingSeeds.UserCustomerId}/roles", new
        {
            UserId = Guid.NewGuid(),
            Role = "Employee",
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }
}
