using System.Net;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class ReportsTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    // ── Admin Dashboard ───────────────────────────────────────────────────────

    [Fact]
    public async Task GetAdminDashboard_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/reports/admin-dashboard");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAdminDashboard_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/reports/admin-dashboard");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetAdminDashboard_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/reports/admin-dashboard");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("totalUsers", body);
        Assert.Contains("totalTitles", body);
        Assert.Contains("activeBorrows", body);
    }

    [Fact]
    public async Task GetAdminDashboard_WithAdmin_ReturnsOk()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.GetAsync("/api/reports/admin-dashboard");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetAdminDashboard_TotalUsersReflectsSeedData()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/reports/admin-dashboard");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        // Seed has 3 users (alice, bob, carol) — totalUsers must not be 0
        Assert.DoesNotContain("\"totalUsers\":0", body);
    }

    [Fact]
    public async Task GetAdminDashboard_TotalTitlesReflectsSeedData()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/reports/admin-dashboard");

        var body = await res.Content.ReadAsStringAsync();
        Assert.DoesNotContain("\"totalTitles\":0", body);
    }

    // ── Library Statistics ────────────────────────────────────────────────────

    [Fact]
    public async Task GetLibraryStatistics_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/reports/library-statistics");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetLibraryStatistics_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/reports/library-statistics");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetLibraryStatistics_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/reports/library-statistics");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEmpty(body);
    }

    [Fact]
    public async Task GetLibraryStatistics_WithAdmin_ReturnsOk()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.GetAsync("/api/reports/library-statistics");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }
}
