using System.Net;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class AuthorsTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task GetAll_NoAuth_ReturnsOkWithList()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/authors");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Orwell", body);
    }

    [Fact]
    public async Task GetById_ExistingAuthor_ReturnsOk()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/authors/{TestingSeeds.AuthorOrwellId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Orwell", body);
    }

    [Fact]
    public async Task GetById_UnknownAuthor_Returns404()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/authors/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Test",
            Surname = "Author",
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithEmployee_Returns201()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Test",
            Surname = "Author",
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Author", body);
    }

    [Fact]
    public async Task Update_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PutAsJsonAsync($"/api/authors/{TestingSeeds.AuthorMartinId}", new
        {
            Id = TestingSeeds.AuthorMartinId,
            Name = "Nat",
            Surname = "Geographic",
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithEmployee_Returns204()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Delete",
            Surname = "Me",
        });
        var error = await createRes.Content.ReadAsStringAsync();
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var deleteRes = await client.DeleteAsync($"/api/authors/{id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteRes.StatusCode);
    }

    [Fact]
    public async Task Update_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PutAsJsonAsync($"/api/authors/{TestingSeeds.AuthorOrwellId}", new
        {
            Id = TestingSeeds.AuthorOrwellId,
            Name = "Hacked",
            Surname = "Name",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Create_ThenGetById_ReturnsMatchingData()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Unique",
            Surname = "AuthorForGet",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/authors/{id}");

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("AuthorForGet", body);
        Assert.Contains("Unique", body);
    }

    [Fact]
    public async Task Update_ThenGetById_ReturnsUpdatedValues()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Before",
            Surname = "Update",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.PutAsJsonAsync($"/api/authors/{id}", new
        {
            Id = id,
            Name = "After",
            Surname = "Update",
        });

        var getRes = await client.GetAsync($"/api/authors/{id}");
        var body = await getRes.Content.ReadAsStringAsync();

        Assert.Contains("After", body);
        Assert.DoesNotContain("Before", body);
    }

    [Fact]
    public async Task Update_TwiceDifferentSurnames_SecondSurnamePersists()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Test",
            Surname = "Original",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.PutAsJsonAsync($"/api/authors/{id}", new { Id = id, Name = "Test", Surname = "FirstUpdate" });
        var lastUpdate = await client.PutAsJsonAsync($"/api/authors/{id}", new { Id = id, Name = "Test", Surname = "SecondUpdate" });

        Assert.Equal(HttpStatusCode.OK, lastUpdate.StatusCode);
        var body = await lastUpdate.Content.ReadAsStringAsync();
        Assert.Contains("SecondUpdate", body);
        Assert.DoesNotContain("FirstUpdate", body);
        Assert.DoesNotContain("Original", body);
    }

    [Fact]
    public async Task Delete_ThenGetById_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Gone",
            Surname = "Author",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/authors/{id}");
        var getRes = await client.GetAsync($"/api/authors/{id}");

        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }

    [Fact]
    public async Task Delete_ThenNotInGetAllList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Gone",
            Surname = "FromList",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/authors/{id}");

        var anonClient = factory.CreateAnonymousClient();
        var listRes = await anonClient.GetAsync("/api/authors");
        var body = await listRes.Content.ReadAsStringAsync();
        Assert.DoesNotContain(id.ToString(), body);
    }

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task Create_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/authors", new
        {
            Name = "Hacker",
            Surname = "Author",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.DeleteAsync($"/api/authors/{TestingSeeds.AuthorOrwellId}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.DeleteAsync($"/api/authors/{TestingSeeds.AuthorOrwellId}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Update_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PutAsJsonAsync($"/api/authors/{TestingSeeds.AuthorOrwellId}", new
        {
            Id = TestingSeeds.AuthorOrwellId,
            Name = "Hacked",
            Surname = "Orwell",
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task Delete_NonExistentAuthor_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.DeleteAsync($"/api/authors/{Guid.NewGuid()}");

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_NonExistentAuthor_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();
        var nonExistentId = Guid.NewGuid();

        var res = await client.PutAsJsonAsync($"/api/authors/{nonExistentId}", new
        {
            Id = nonExistentId,
            Name = "Ghost",
            Surname = "Author",
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }
}
