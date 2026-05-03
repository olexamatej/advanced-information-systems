using System.Net;
using System.Text.Json;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class PhysicalCopiesTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task GetAll_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/inventory/copies");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/inventory/copies");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookNineteenEightyFourId,
            PurchaseDate = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Update_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PatchAsJsonAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}", new
        {
            Id = TestingSeeds.Copy1984_2Id,
            State = 4,
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.DeleteAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Happy-path reads ──────────────────────────────────────────────────────

    [Fact]
    public async Task GetAll_WithEmployee_ReturnsNonEmptyList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/inventory/copies");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEqual("[]", body.Trim());
    }

    [Fact]
    public async Task GetAll_WithAdmin_ReturnsOk()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.GetAsync("/api/inventory/copies");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_FilterByTitleId_ExcludesOtherTitles()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/inventory/copies?titleId={TestingSeeds.BookNineteenEightyFourId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.BookNineteenEightyFourId.ToString(), body);
        Assert.DoesNotContain(TestingSeeds.MagazineNatGeoId.ToString(), body);
    }

    [Fact]
    public async Task GetById_ExistingCopy_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetById_UnknownCopy_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/inventory/copies/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    // ── Create → Read ─────────────────────────────────────────────────────────

    [Fact]
    public async Task Create_WithEmployee_Returns201WithTitleId()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookNineteenEightyFourId,
            PurchaseDate = new DateTime(2024, 6, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.BookNineteenEightyFourId.ToString(), body);
    }

    [Fact]
    public async Task Create_ThenGetById_ReturnsCreatedCopy()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.MagazineNatGeoId,
            PurchaseDate = new DateTime(2024, 3, 15, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/inventory/copies/{id}");

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains(id.ToString(), body);
    }

    [Fact]
    public async Task Create_ThenAppearsInFilteredList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookFellowshipId,
            PurchaseDate = new DateTime(2023, 7, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var listRes = await client.GetAsync($"/api/inventory/copies?titleId={TestingSeeds.BookFellowshipId}");
        var body = await listRes.Content.ReadAsStringAsync();

        Assert.Contains(id.ToString(), body);
    }

    // ── Update (state change) → Read ──────────────────────────────────────────

    [Fact]
    public async Task Update_StateChange_PersistsInSubsequentGet()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookFellowshipId,
            PurchaseDate = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var patchRes = await client.PatchAsJsonAsync($"/api/inventory/copies/{id}", new
        {
            Id = id,
            State = 4,
        });
        Assert.Equal(HttpStatusCode.OK, patchRes.StatusCode);

        var getRes = await client.GetAsync($"/api/inventory/copies/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("Damaged", body);
    }

    [Fact]
    public async Task Update_IdMismatch_Returns400()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PatchAsJsonAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}", new
        {
            Id = Guid.NewGuid(),
            State = 0,
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Update_TwiceInARow_SecondStatePersists()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookFellowshipId,
            PurchaseDate = new DateTime(2022, 5, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.PatchAsJsonAsync($"/api/inventory/copies/{id}", new { Id = id, State = 3 }); // Lost
        var secondPatch = await client.PatchAsJsonAsync($"/api/inventory/copies/{id}", new { Id = id, State = 4 }); // Damaged

        Assert.Equal(HttpStatusCode.OK, secondPatch.StatusCode);
        var body = await secondPatch.Content.ReadAsStringAsync();
        Assert.Contains("Damaged", body);
        Assert.DoesNotContain("Lost", body);
    }

    [Fact]
    public async Task Update_StateToAvailable_ThenVerifyGetReflectsChange()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.MagazineNatGeoId,
            PurchaseDate = new DateTime(2023, 4, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 3, // Lost
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.PatchAsJsonAsync($"/api/inventory/copies/{id}", new { Id = id, State = 0 }); // Available

        var getRes = await client.GetAsync($"/api/inventory/copies/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("Available", body);
        Assert.DoesNotContain("Lost", body);
    }

    // ── Delete → 404 ──────────────────────────────────────────────────────────

    [Fact]
    public async Task Delete_WithEmployee_Returns204()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.MagazineNatGeoId,
            PurchaseDate = new DateTime(2023, 9, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var deleteRes = await client.DeleteAsync($"/api/inventory/copies/{id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteRes.StatusCode);
    }

    [Fact]
    public async Task Delete_ThenGetById_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookNineteenEightyFourId,
            PurchaseDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/inventory/copies/{id}");
        var getRes = await client.GetAsync($"/api/inventory/copies/{id}");

        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }

    [Fact]
    public async Task Delete_ThenNotInFilteredList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookNineteenEightyFourId,
            PurchaseDate = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/inventory/copies/{id}");

        var listRes = await client.GetAsync($"/api/inventory/copies?titleId={TestingSeeds.BookNineteenEightyFourId}");
        var body = await listRes.Content.ReadAsStringAsync();
        Assert.DoesNotContain(id.ToString(), body);
    }

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task Create_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = TestingSeeds.BookNineteenEightyFourId,
            PurchaseDate = new DateTime(2023, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.DeleteAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Update_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PatchAsJsonAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}", new
        {
            Id = TestingSeeds.Copy1984_2Id,
            State = 4,
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/inventory/copies/{TestingSeeds.Copy1984_2Id}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task Delete_NonExistentCopy_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.DeleteAsync($"/api/inventory/copies/{Guid.NewGuid()}");

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_NonExistentCopy_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();
        var nonExistentId = Guid.NewGuid();

        var res = await client.PatchAsJsonAsync($"/api/inventory/copies/{nonExistentId}", new
        {
            Id = nonExistentId,
            State = 0,
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Create_NonExistentTitleId_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = Guid.NewGuid(),
            PurchaseDate = new DateTime(2023, 6, 1, 0, 0, 0, DateTimeKind.Utc),
            State = 0,
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }
}
