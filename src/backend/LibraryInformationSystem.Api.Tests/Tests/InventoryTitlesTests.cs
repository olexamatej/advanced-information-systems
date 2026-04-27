using System.Net;
using System.Text.Json;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class InventoryTitlesTests(LibraryApiFactory factory)
{
    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task GetAll_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/inventory/titles");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/inventory/titles");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task CreateBook_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Anon Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            Isbn = "000-0-00-000001-1",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task CreateBook_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Forbidden Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 200,
            Isbn = "000-0-00-000002-2",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.DeleteAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Happy-path reads ──────────────────────────────────────────────────────

    [Fact]
    public async Task GetAll_WithEmployee_ReturnsSeedTitles()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/inventory/titles");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Nineteen Eighty-Four", body);
        Assert.Contains("Fellowship", body);
    }

    [Fact]
    public async Task GetAll_SearchFilter_ReturnsMatchingOnly()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/inventory/titles?search=Fellowship");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Fellowship", body);
        Assert.DoesNotContain("Nineteen Eighty-Four", body);
    }

    [Fact]
    public async Task GetAll_GenreFilter_ReturnsMatchingOnly()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/inventory/titles?genre=Fantasy");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Fellowship", body);
        Assert.DoesNotContain("Nineteen Eighty-Four", body);
    }

    [Fact]
    public async Task GetById_ExistingTitle_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Nineteen Eighty-Four", body);
    }

    [Fact]
    public async Task GetById_UnknownTitle_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/inventory/titles/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task GetCopies_ForExistingTitle_ReturnsNonEmptyList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}/copies");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEqual("[]", body.Trim());
    }

    // ── Create Book → Read ────────────────────────────────────────────────────

    [Fact]
    public async Task CreateBook_WithEmployee_Returns201WithTitleName()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "New Test Book",
            Genre = 0,
            PublicationDate = new DateTime(2022, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 300,
            Isbn = "978-1-23-456789-0",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("New Test Book", body);
    }

    [Fact]
    public async Task CreateBook_ThenGetById_ReturnsCorrectData()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Verify Book Title",
            Genre = 3,
            PublicationDate = new DateTime(2021, 6, 15, 0, 0, 0, DateTimeKind.Utc),
            Pages = 450,
            Isbn = "978-9-87-654321-0",
            AuthorIds = new[] { TestingSeeds.AuthorTolkienId },
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("Verify Book Title", body);
        Assert.Contains("History", body);
        Assert.Contains("Tolkien", body);
    }

    [Fact]
    public async Task CreateBook_WithCoverImageUrl_ReturnsCoverImageInDetail()
    {
        var client = await factory.LoginAsEmployeeAsync();
        const string coverImageUrl = "https://images.example.com/covers/test-book.jpg";

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Cover Image Book",
            Genre = 0,
            PublicationDate = new DateTime(2021, 2, 10, 0, 0, 0, DateTimeKind.Utc),
            Pages = 220,
            Isbn = "978-1-11-222333-4",
            CoverImageUrl = coverImageUrl,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);

        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");
        var body = await getRes.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        Assert.Contains(coverImageUrl, body);
    }

    [Fact]
    public async Task CreateBook_AppearsInInventoryList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "List Appearance Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 3, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 200,
            Isbn = "978-0-00-000010-0",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var listRes = await client.GetAsync("/api/inventory/titles");
        var body = await listRes.Content.ReadAsStringAsync();

        Assert.Contains(id.ToString(), body);
    }

    // ── Create Magazine → Read ────────────────────────────────────────────────

    [Fact]
    public async Task CreateMagazine_WithEmployee_Returns201()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/titles/magazines", new
        {
            TitleName = "New Test Magazine",
            Genre = 2,
            PublicationDate = new DateTime(2024, 2, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 80,
            Issn = "1234-5678",
            AuthorIds = new[] { TestingSeeds.AuthorMartinId },
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("New Test Magazine", body);
    }

    [Fact]
    public async Task CreateMagazine_ThenGetById_ReturnsMagazineType()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/magazines", new
        {
            TitleName = "Verified Magazine",
            Genre = 2,
            PublicationDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            Issn = "9876-5432",
            AuthorIds = new[] { TestingSeeds.AuthorMartinId },
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");
        var body = await getRes.Content.ReadAsStringAsync();

        Assert.Contains("Verified Magazine", body);
        Assert.Contains("Magazine", body);
    }

    // ── Update → Read ─────────────────────────────────────────────────────────

    [Fact]
    public async Task Update_TitleName_PersistsChange()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Original Title",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 200,
            Isbn = "111-1-11-111111-1",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var updateRes = await client.PutAsJsonAsync($"/api/inventory/titles/{id}", new
        {
            Id = id,
            TitleName = "Updated Title",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 200,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        Assert.Equal(HttpStatusCode.OK, updateRes.StatusCode);

        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("Updated Title", body);
        Assert.DoesNotContain("Original Title", body);
    }

    [Fact]
    public async Task Update_TwiceDifferentNames_SecondNamePersists()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "First Name",
            Genre = 0,
            PublicationDate = new DateTime(2019, 3, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            Isbn = "222-2-22-222222-2",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.PutAsJsonAsync($"/api/inventory/titles/{id}", new
        {
            Id = id, TitleName = "Second Name", Genre = 0,
            PublicationDate = new DateTime(2019, 3, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100, AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        var lastUpdate = await client.PutAsJsonAsync($"/api/inventory/titles/{id}", new
        {
            Id = id, TitleName = "Third Name", Genre = 0,
            PublicationDate = new DateTime(2019, 3, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100, AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.Equal(HttpStatusCode.OK, lastUpdate.StatusCode);
        var body = await lastUpdate.Content.ReadAsStringAsync();
        Assert.Contains("Third Name", body);
        Assert.DoesNotContain("Second Name", body);
        Assert.DoesNotContain("First Name", body);
    }

    [Fact]
    public async Task Update_ChangesAuthorList_NewAuthorReflectedInGet()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Multi-Author Test",
            Genre = 0,
            PublicationDate = new DateTime(2018, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 150,
            Isbn = "333-3-33-333333-3",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var updateRes = await client.PutAsJsonAsync($"/api/inventory/titles/{id}", new
        {
            Id = id,
            TitleName = "Multi-Author Test",
            Genre = 0,
            PublicationDate = new DateTime(2018, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 150,
            AuthorIds = new[] { TestingSeeds.AuthorTolkienId },
        });
        Assert.Equal(HttpStatusCode.OK, updateRes.StatusCode);

        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("Tolkien", body);
    }

    [Fact]
    public async Task Update_PageCount_PersistsChange()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Page Count Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            Isbn = "444-4-44-000001-1",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.PutAsJsonAsync($"/api/inventory/titles/{id}", new
        {
            Id = id,
            TitleName = "Page Count Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 999,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("999", body);
    }

    [Fact]
    public async Task Update_CoverImageUrl_PersistsChange()
    {
        var client = await factory.LoginAsEmployeeAsync();
        const string updatedCoverImageUrl = "https://images.example.com/covers/updated-title.jpg";

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Update Cover Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 180,
            Isbn = "444-4-44-000002-2",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var updateRes = await client.PutAsJsonAsync($"/api/inventory/titles/{id}", new
        {
            Id = id,
            TitleName = "Update Cover Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 180,
            CoverImageUrl = updatedCoverImageUrl,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        Assert.Equal(HttpStatusCode.OK, updateRes.StatusCode);

        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");
        var body = await getRes.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        Assert.Contains(updatedCoverImageUrl, body);
    }

    // ── Delete → 404 ──────────────────────────────────────────────────────────

    [Fact]
    public async Task Delete_WithEmployee_Returns204()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Delete Me Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            Isbn = "444-4-44-444444-4",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var deleteRes = await client.DeleteAsync($"/api/inventory/titles/{id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteRes.StatusCode);
    }

    [Fact]
    public async Task Delete_ThenInventoryGetById_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Gone Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 50,
            Isbn = "555-5-55-555555-5",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/inventory/titles/{id}");
        var getRes = await client.GetAsync($"/api/inventory/titles/{id}");

        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }

    [Fact]
    public async Task Delete_ThenCatalogGetById_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Catalog Gone Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 50,
            Isbn = "666-6-66-666666-6",
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/inventory/titles/{id}");
        var catalogClient = factory.CreateAnonymousClient();
        var getRes = await catalogClient.GetAsync($"/api/catalog/titles/{id}");

        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task Update_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PutAsJsonAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}", new
        {
            Id = TestingSeeds.BookNineteenEightyFourId,
            TitleName = "Hacked Title",
            Genre = 0,
            PublicationDate = new DateTime(1949, 6, 8, 0, 0, 0, DateTimeKind.Utc),
            Pages = 328,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.DeleteAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task CreateMagazine_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/inventory/titles/magazines", new
        {
            TitleName = "Anon Magazine",
            Genre = 2,
            PublicationDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 80,
            Issn = "0000-0001",
            AuthorIds = new[] { TestingSeeds.AuthorMartinId },
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task CreateMagazine_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/titles/magazines", new
        {
            TitleName = "Customer Magazine",
            Genre = 2,
            PublicationDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 80,
            Issn = "0000-0002",
            AuthorIds = new[] { TestingSeeds.AuthorMartinId },
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Update_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PutAsJsonAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}", new
        {
            Id = TestingSeeds.BookNineteenEightyFourId,
            TitleName = "Hacked Title",
            Genre = 0,
            PublicationDate = new DateTime(1949, 6, 8, 0, 0, 0, DateTimeKind.Utc),
            Pages = 328,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetCopies_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}/copies");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetCopies_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}/copies");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task Delete_NonExistentTitle_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.DeleteAsync($"/api/inventory/titles/{Guid.NewGuid()}");

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_NonExistentTitle_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();
        var nonExistentId = Guid.NewGuid();

        var res = await client.PutAsJsonAsync($"/api/inventory/titles/{nonExistentId}", new
        {
            Id = nonExistentId,
            TitleName = "Ghost Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_IdMismatch_Returns400()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PutAsJsonAsync($"/api/inventory/titles/{TestingSeeds.BookNineteenEightyFourId}", new
        {
            Id = Guid.NewGuid(),
            TitleName = "Mismatch Book",
            Genre = 0,
            PublicationDate = new DateTime(1949, 6, 8, 0, 0, 0, DateTimeKind.Utc),
            Pages = 328,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task CreateBook_WithNonExistentAuthorId_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/inventory/titles/books", new
        {
            TitleName = "Orphan Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            Isbn = "777-7-77-777777-7",
            AuthorIds = new[] { Guid.NewGuid() },
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task GetCopies_NonExistentTitle_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/inventory/titles/{Guid.NewGuid()}/copies");

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }
}
