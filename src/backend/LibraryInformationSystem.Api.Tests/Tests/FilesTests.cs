using System.Net;
using System.Text.Json;
using LibraryInformationSystem.Api.Services;
using LibraryInformationSystem.DAL;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.Options;
using LibraryInformationSystem.DAL.Seeds;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class FilesTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task Create_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "cover.jpg",
            FileType = "image/jpeg",
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "cover.jpg",
            FileType = "image/jpeg",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/files/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/files/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.DeleteAsync($"/api/files/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Delete_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.DeleteAsync($"/api/files/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Happy-path: create ────────────────────────────────────────────────────

    [Fact]
    public async Task Create_WithEmployee_Returns201WithFileAndPresignedUrl()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "cover.jpg",
            FileType = "image/jpeg",
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("presignedUploadUrl", body);
        Assert.Contains("file", body);
        Assert.Contains("id", body);
    }

    [Fact]
    public async Task Create_WithAdmin_Returns201()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "photo.png",
            FileType = "image/png",
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
    }

    [Fact]
    public async Task Create_PresignedUrlIsNonEmpty()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "test.jpg",
            FileType = "image/jpeg",
        });

        res.EnsureSuccessStatusCode();
        var doc = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
        var url = doc.RootElement.GetProperty("presignedUploadUrl").GetString();
        Assert.False(string.IsNullOrEmpty(url));
    }

    [Fact]
    public async Task Create_ResponseContainsCorrectFileType()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "doc.pdf",
            FileType = "application/pdf",
        });

        res.EnsureSuccessStatusCode();
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("application/pdf", body);
    }

    // ── Happy-path: get ───────────────────────────────────────────────────────

    [Fact]
    public async Task GetById_ExistingFile_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "get-test.jpg",
            FileType = "image/jpeg",
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("file").GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/files/{id}");

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains(id.ToString(), body);
        Assert.Contains("image/jpeg", body);
    }

    [Fact]
    public async Task GetById_ExistingFile_ContainsKeyAndUrl()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "meta-check.jpg",
            FileType = "image/jpeg",
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("file").GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/files/{id}");

        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("key", body);
        Assert.Contains("url", body);
        Assert.Contains("uploadDate", body);
    }

    [Fact]
    public async Task GetById_NonExistentFile_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/files/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    // ── Happy-path: delete ────────────────────────────────────────────────────

    [Fact]
    public async Task Delete_ExistingFile_Returns204()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "to-delete.jpg",
            FileType = "image/jpeg",
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("file").GetProperty("id").GetGuid();

        var deleteRes = await client.DeleteAsync($"/api/files/{id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteRes.StatusCode);
    }

    [Fact]
    public async Task Delete_ThenGetById_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "gone.jpg",
            FileType = "image/jpeg",
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("file").GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/files/{id}");

        var getRes = await client.GetAsync($"/api/files/{id}");
        Assert.Equal(HttpStatusCode.NotFound, getRes.StatusCode);
    }

    [Fact]
    public async Task Delete_NonExistentFile_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.DeleteAsync($"/api/files/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Delete_AlreadyDeletedFile_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/files", new
        {
            FileName = "double-delete.jpg",
            FileType = "image/jpeg",
        });
        createRes.EnsureSuccessStatusCode();
        var id = JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("file").GetProperty("id").GetGuid();

        await client.DeleteAsync($"/api/files/{id}");
        var secondDelete = await client.DeleteAsync($"/api/files/{id}");

        Assert.Equal(HttpStatusCode.NotFound, secondDelete.StatusCode);
    }

    // ── Orphan cleanup ────────────────────────────────────────────────────────

    [Fact]
    public async Task OrphanCleanup_OldUnreferencedFile_IsDeleted()
    {
        // Insert a FileEntity that is old enough to be considered orphaned and
        // is not referenced by any title, then run the cleanup directly.
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();

        var orphan = new FileEntity
        {
            Id = Guid.NewGuid(),
            Key = $"orphan/{Guid.NewGuid()}.jpg",
            Url = $"http://test-storage/library/orphan.jpg",
            FileType = "image/jpeg",
            UploadDate = DateTime.UtcNow.AddHours(-2), // older than the 30-min grace period
        };
        db.Files.Add(orphan);
        await db.SaveChangesAsync();

        var cleanup = new OrphanedFileCleanupService(
            factory.Services.GetRequiredService<IServiceScopeFactory>(),
            factory.Services.GetRequiredService<ILogger<OrphanedFileCleanupService>>(),
            factory.Services.GetRequiredService<MinioOptions>());

        await cleanup.RunCleanupAsync();

        var stillExists = await db.Files.AnyAsync(f => f.Id == orphan.Id);
        Assert.False(stillExists);
    }

    [Fact]
    public async Task OrphanCleanup_NewUnreferencedFile_IsNotDeleted()
    {
        // A freshly created file should survive the cleanup (within grace period).
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();

        var newFile = new FileEntity
        {
            Id = Guid.NewGuid(),
            Key = $"new/{Guid.NewGuid()}.jpg",
            Url = $"http://test-storage/library/new.jpg",
            FileType = "image/jpeg",
            UploadDate = DateTime.UtcNow, // brand new — inside grace period
        };
        db.Files.Add(newFile);
        await db.SaveChangesAsync();

        var cleanup = new OrphanedFileCleanupService(
            factory.Services.GetRequiredService<IServiceScopeFactory>(),
            factory.Services.GetRequiredService<ILogger<OrphanedFileCleanupService>>(),
            factory.Services.GetRequiredService<MinioOptions>());

        await cleanup.RunCleanupAsync();

        var stillExists = await db.Files.AnyAsync(f => f.Id == newFile.Id);
        Assert.True(stillExists);

        // Clean up manually so it doesn't affect other tests
        db.Files.Remove(newFile);
        await db.SaveChangesAsync();
    }

    [Fact]
    public async Task OrphanCleanup_OldFileReferencedByTitle_IsNotDeleted()
    {
        // A file referenced by a title's CoverImageId must never be deleted.
        // TestingSeeds.CoverFile1Id is already referenced by the 1984 book.
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();

        // Back-date the seed cover image to make it "old"
        var coverFile = await db.Files.FindAsync(TestingSeeds.CoverFile1Id);
        if (coverFile is not null)
        {
            coverFile.UploadDate = DateTime.UtcNow.AddDays(-7);
            await db.SaveChangesAsync();
        }

        var cleanup = new OrphanedFileCleanupService(
            factory.Services.GetRequiredService<IServiceScopeFactory>(),
            factory.Services.GetRequiredService<ILogger<OrphanedFileCleanupService>>(),
            factory.Services.GetRequiredService<MinioOptions>());

        await cleanup.RunCleanupAsync();

        var stillExists = await db.Files.AnyAsync(f => f.Id == TestingSeeds.CoverFile1Id);
        Assert.True(stillExists);
    }
}
