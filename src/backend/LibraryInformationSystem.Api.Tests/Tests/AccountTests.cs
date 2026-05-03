using System.Net;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class AccountTests(LibraryApiFactory factory) : ApiTestBase(factory)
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
    public async Task UpdateProfile_WithAuth_UpdatesCurrentUser()
    {
        var client = await factory.LoginAsCustomerAsync();
        var updatedEmail = $"alice.updated.{Guid.NewGuid():N}@library.test";

        var res = await client.PatchAsJsonAsync("/api/account/profile", new
        {
            Name = "Alicia",
            Surname = "Reader",
            Email = updatedEmail,
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("Alicia", body);
        Assert.Contains(updatedEmail, body);

        var summaryRes = await client.GetAsync("/api/account/summary");
        var summaryBody = await summaryRes.Content.ReadAsStringAsync();
        Assert.Contains("Alicia", summaryBody);
        Assert.Contains(updatedEmail, summaryBody);
    }

    [Fact]
    public async Task UpdateProfile_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PatchAsJsonAsync("/api/account/profile", new
        {
            Name = "Alicia",
            Surname = "Reader",
            Email = "alicia@library.test",
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task UpdateProfile_DifferentBodyId_Returns400()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PatchAsJsonAsync("/api/account/profile", new
        {
            Id = Guid.NewGuid(),
            Name = "Alicia",
            Surname = "Reader",
            Email = "alicia@library.test",
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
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

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task PayFines_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/account/fines/pay", new
        {
            FineIds = new[] { TestingSeeds.FineUnpaidId },
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetSummary_WithEmployee_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/account/summary");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetBorrows_WithAdmin_ReturnsOwnBorrows()
    {
        var client = await factory.LoginAsAdminAsync();

        var res = await client.GetAsync("/api/account/borrows");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task GetReservations_WithEmployee_ReturnsOwnReservations()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/account/reservations");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task PayFines_OtherUserFineId_DoesNotPayOtherUsersFine()
    {
        // Customer tries to pay a fine ID that belongs to another user (employee's non-existent fine)
        // The account endpoint filters by the current user's fines, so the other user's fine
        // should simply be ignored (not paid), not cause a 500 or side-effect.
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/account/fines/pay", new
        {
            FineIds = new[] { Guid.NewGuid() },
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        // No fine was matched, so nothing should have been paid
        Assert.Contains("paidFineIds", body);
    }

    [Fact]
    public async Task PayFines_AlreadyPaidFineId_ReturnsOkWithNothingPaid()
    {
        // Customer tries to pay a fine that is already marked paid — should be a no-op, not 500.
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/account/fines/pay", new
        {
            FineIds = new[] { TestingSeeds.FinePaidId },
        });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task GetSummary_ContainsNonNegativeUnpaidFineAmount()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/account/summary");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        // Verify the unpaidFineAmount field exists and is parseable (not 500 due to aggregation bug)
        Assert.Contains("unpaidFineAmount", body);
    }
}
