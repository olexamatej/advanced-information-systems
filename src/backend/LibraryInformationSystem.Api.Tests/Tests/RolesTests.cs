using System.Net;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class RolesTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task GetAll_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/roles");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/roles");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithEmployee_ReturnsOkWithAllThreeRoles()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/roles");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Customer", body);
        Assert.Contains("Employee", body);
        Assert.Contains("Admin", body);
    }

    [Fact]
    public async Task GetAll_WithAdmin_ReturnsOk()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.GetAsync("/api/roles");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }
}
