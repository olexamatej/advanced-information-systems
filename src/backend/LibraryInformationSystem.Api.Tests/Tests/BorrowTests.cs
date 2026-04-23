using System.Net;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class BorrowTests(LibraryApiFactory factory)
{
    [Fact]
    public async Task GetAll_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/borrows");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithCustomerRole_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/borrows");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithEmployee_ReturnsOkWithList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/borrows");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEqual("[]", body.Trim());
    }

    [Fact]
    public async Task GetAll_FilteredByUserId_ReturnsMatchingBorrows()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/borrows?userId={TestingSeeds.UserCustomerId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.UserCustomerId.ToString(), body);
    }

    [Fact]
    public async Task GetById_ExistingBorrow_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/borrows/{TestingSeeds.BorrowActiveId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetById_UnknownBorrow_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/borrows/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task GetOverdue_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/borrows/overdue");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Create_ValidBorrow_Returns201()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = TestingSeeds.CopyNatGeoId,
            DueDate = DateTime.UtcNow.AddDays(14),
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
    }

    [Fact]
    public async Task Return_ActiveBorrow_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync($"/api/borrows/{TestingSeeds.BorrowActiveId}/return", new
        {
            ReturnState = 1,
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithAdmin_Returns201()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = TestingSeeds.Copy1984_2Id,
            DueDate = DateTime.UtcNow.AddDays(14),
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = TestingSeeds.CopyNatGeoId,
            DueDate = DateTime.UtcNow.AddDays(14),
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Create_ThenGetById_ReturnsCreatedBorrow()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = TestingSeeds.CopyLotrId,
            DueDate = DateTime.UtcNow.AddDays(21),
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/borrows/{id}");

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.UserCustomerId.ToString(), body);
    }

    [Fact]
    public async Task Create_ThenReturn_GetReflectsReturnedState()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserEmployeeId,
            PhysicalCopyId = TestingSeeds.CopyNatGeoId,
            DueDate = DateTime.UtcNow.AddDays(7),
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var returnRes = await client.PostAsJsonAsync($"/api/borrows/{id}/return", new
        {
            ReturnState = 1, // ReturnedOnTime
        });
        Assert.Equal(HttpStatusCode.OK, returnRes.StatusCode);

        var getRes = await client.GetAsync($"/api/borrows/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("Returned", body);
        Assert.Contains("ReturnedOnTime", body);
    }

    [Fact]
    public async Task GetAll_FilterByState_ActiveBorrowsOnly()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/borrows?state=Active");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.DoesNotContain("\"borrowState\":\"Returned\"", body);
    }

    [Fact]
    public async Task GetAll_FilterByState_ReturnedBorrowsOnly()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/borrows?state=Returned");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        // The seed has at least one returned borrow
        Assert.Contains(TestingSeeds.BorrowReturnedId.ToString(), body);
    }

    [Fact]
    public async Task Return_WithDamagedState_BodyContainsDamagedReturn()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = TestingSeeds.Copy1984_2Id,
            DueDate = DateTime.UtcNow.AddDays(14),
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var returnRes = await client.PostAsJsonAsync($"/api/borrows/{id}/return", new
        {
            ReturnState = 3, // ReturnedDamaged
        });

        Assert.Equal(HttpStatusCode.OK, returnRes.StatusCode);
        var body = await returnRes.Content.ReadAsStringAsync();
        Assert.Contains("ReturnedDamaged", body);
    }

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task GetById_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/borrows/{TestingSeeds.BorrowActiveId}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/borrows/{TestingSeeds.BorrowActiveId}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetOverdue_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/borrows/overdue");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetOverdue_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/borrows/overdue");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Return_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync($"/api/borrows/{TestingSeeds.BorrowActiveId}/return", new
        {
            ReturnState = 1,
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Return_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync($"/api/borrows/{TestingSeeds.BorrowActiveId}/return", new
        {
            ReturnState = 1,
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task Return_AlreadyReturnedBorrow_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync($"/api/borrows/{TestingSeeds.BorrowReturnedId}/return", new
        {
            ReturnState = 1,
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Return_NonExistentBorrow_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync($"/api/borrows/{Guid.NewGuid()}/return", new
        {
            ReturnState = 1,
        });

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithNonExistentCopyId_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = Guid.NewGuid(),
            DueDate = DateTime.UtcNow.AddDays(14),
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithNonExistentUserId_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = Guid.NewGuid(),
            PhysicalCopyId = TestingSeeds.CopyNatGeoId,
            DueDate = DateTime.UtcNow.AddDays(14),
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Create_AlreadyBorrowedCopy_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        // Copy1984_1Id has state Borrowed in seed data
        var res = await client.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = TestingSeeds.Copy1984_1Id,
            DueDate = DateTime.UtcNow.AddDays(14),
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithEmployee_DoesNotReturn500()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/borrows");

        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }
}
