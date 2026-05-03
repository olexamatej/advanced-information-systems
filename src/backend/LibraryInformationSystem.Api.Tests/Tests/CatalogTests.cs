using System.Net;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class CatalogTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task GetTitles_NoAuth_ReturnsOkWithList()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/catalog/titles");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Nineteen Eighty-Four", body);
    }

    [Fact]
    public async Task GetTitles_SearchByName_ReturnsMatchingTitles()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/catalog/titles?search=Nineteen");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Nineteen Eighty-Four", body);
        Assert.DoesNotContain("Fellowship", body);
    }

    [Fact]
    public async Task GetTitles_FilterByGenre_ReturnsMatchingTitles()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/catalog/titles?genre=Fantasy");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Fellowship", body);
        Assert.DoesNotContain("Nineteen Eighty-Four", body);
    }

    [Fact]
    public async Task GetTitleById_ExistingId_ReturnsOk()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/catalog/titles/{TestingSeeds.BookNineteenEightyFourId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Nineteen Eighty-Four", body);
    }

    [Fact]
    public async Task GetTitleById_UnknownId_Returns404()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/catalog/titles/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task GetAvailability_ExistingTitle_ReturnsAvailabilityInfo()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/catalog/titles/{TestingSeeds.BookNineteenEightyFourId}/availability");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("totalCopies", body);
        Assert.Contains("availableCopies", body);
    }

    [Fact]
    public async Task GetMeta_ReturnsGenresAndTypes()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/catalog/meta");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("genres", body);
        Assert.Contains("Fiction", body);
        Assert.Contains("Fantasy", body);
        Assert.Contains("Book", body);
        Assert.Contains("Magazine", body);
    }

    [Fact]
    public async Task GetAvailability_UnknownTitle_Returns404()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/catalog/titles/{Guid.NewGuid()}/availability");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task GetTitleById_ContainsAuthorInfo()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/catalog/titles/{TestingSeeds.BookNineteenEightyFourId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Orwell", body);
        Assert.Contains("authors", body);
    }

    [Fact]
    public async Task GetTitleById_ContainsAvailabilityFields()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/catalog/titles/{TestingSeeds.BookNineteenEightyFourId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("totalCopies", body);
        Assert.Contains("availableCopies", body);
    }

    [Fact]
    public async Task GetTitles_SearchMatchesPartialName()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/catalog/titles?search=National");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("National Geographic", body);
        Assert.DoesNotContain("Fellowship", body);
    }

    [Fact]
    public async Task GetTitles_GenreScience_ReturnsMagazine()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/catalog/titles?genre=Science");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("National Geographic", body);
        Assert.DoesNotContain("Nineteen Eighty-Four", body);
    }

    [Fact]
    public async Task GetTitles_UnmatchedSearch_ReturnsEmptyList()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/catalog/titles?search=ZzZzZzNonExistentTitle");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("\"items\":[]", body);
        Assert.Contains("\"total\":0", body);
    }

    [Fact]
    public async Task GetAvailability_1984_HasCorrectTotalCopies()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/catalog/titles/{TestingSeeds.BookNineteenEightyFourId}/availability");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        // Seed inserts 2 physical copies for 1984
        Assert.Contains("\"totalCopies\":2", body);
    }
}
