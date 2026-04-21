using System.Net;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class AccountTests(LibraryApiFactory factory)
{
    [Fact]
    public async Task GetSummary_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/account/summary");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetSummary_WithAuth_ReturnsOk()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/summary");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetBorrows_WithAuth_ReturnsCustomerBorrows()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/borrows");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEqual("[]", body.Trim());
    }

    [Fact]
    public async Task GetReservations_WithAuth_ReturnsCustomerReservations()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/reservations");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEqual("[]", body.Trim());
    }

    [Fact]
    public async Task GetFines_WithAuth_ReturnsCustomerFines()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/fines");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEqual("[]", body.Trim());
    }

    [Fact]
    public async Task PayFines_AllUnpaid_ReturnsOk()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/account/fines/pay", new
        {
            FineIds = new[] { TestingSeeds.FineUnpaidId },
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetBorrows_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/account/borrows");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetReservations_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/account/reservations");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetFines_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/account/fines");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetFines_PaidFilter_ReturnsOnlyPaid()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/fines?paid=true");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.FinePaidId.ToString(), body);
        Assert.DoesNotContain(TestingSeeds.FineUnpaidId.ToString(), body);
    }

    [Fact]
    public async Task GetFines_UnpaidFilter_ReturnsOnlyUnpaid()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/fines?paid=false");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.FineUnpaidId.ToString(), body);
        Assert.DoesNotContain(TestingSeeds.FinePaidId.ToString(), body);
    }

    [Fact]
    public async Task GetSummary_ContainsExpectedFields()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/summary");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("activeBorrowCount", body);
        Assert.Contains("activeReservationCount", body);
        Assert.Contains("unpaidFineAmount", body);
    }

    [Fact]
    public async Task PayFines_EmptyFineIds_PaysAllUnpaid()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/account/fines/pay", new
        {
            FineIds = Array.Empty<Guid>(),
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("paidFineIds", body);
        Assert.Contains("totalPaid", body);
    }

    [Fact]
    public async Task GetBorrows_StateFilter_Active_ReturnsActiveBorrows()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/borrows?state=Active");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.DoesNotContain("\"borrowState\":\"Returned\"", body);
    }

    [Fact]
    public async Task GetReservations_StateFilter_Active_ReturnsActiveReservations()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/reservations?state=Active");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.DoesNotContain("\"state\":\"Cancelled\"", body);
    }
}
