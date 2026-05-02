using System.Net;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class HealthTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task GetHealth_Anonymous_Returns200()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/health");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetHealth_ReturnsAliveBody()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/health");
        var body = await res.Content.ReadAsStringAsync();

        Assert.Contains("alive", body);
    }

    [Fact]
    public async Task GetHealth_WithAuthenticatedUser_StillReturns200()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/health");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }
}
