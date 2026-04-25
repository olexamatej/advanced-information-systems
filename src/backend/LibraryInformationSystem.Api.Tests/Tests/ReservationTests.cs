using System.Net;
using LibraryInformationSystem.DAL.Seeds;
using System.Net.Http.Json;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class ReservationTests(LibraryApiFactory factory)
{
    [Fact]
    public async Task Create_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.BookNineteenEightyFourId,
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithCustomer_Returns201()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.BookNineteenEightyFourId,
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/reservations");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithEmployee_ReturnsOkWithList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/reservations");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.NotEqual("[]", body.Trim());
    }

    [Fact]
    public async Task GetById_ExistingReservation_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/reservations/{TestingSeeds.ReservationActiveId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Cancel_ByOwner_Returns204()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsync($"/api/reservations/{TestingSeeds.ReservationActiveId}/cancel", null);

        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
    }

    [Fact]
    public async Task Cancel_ByEmployee_Returns204()
    {
        var employeeClient = await factory.LoginAsEmployeeAsync();

        var createRes = await employeeClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.MagazineNatGeoId,
        });
        createRes.EnsureSuccessStatusCode();
        var body = await createRes.Content.ReadAsStringAsync();
        var id = System.Text.Json.JsonDocument.Parse(body).RootElement.GetProperty("id").GetGuid();

        var cancelRes = await employeeClient.PostAsync($"/api/reservations/{id}/cancel", null);

        Assert.Equal(HttpStatusCode.NoContent, cancelRes.StatusCode);
    }

    [Fact]
    public async Task GetById_UnknownReservation_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/reservations/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_FilteredByUserId_ReturnsMatchingReservations()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/reservations?userId={TestingSeeds.UserCustomerId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.UserCustomerId.ToString(), body);
    }

    [Fact]
    public async Task Create_ThenGetById_ReturnsCreatedReservation()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var employeeClient = await factory.LoginAsEmployeeAsync();

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.BookNineteenEightyFourId,
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await employeeClient.GetAsync($"/api/reservations/{id}");

        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.UserCustomerId.ToString(), body);
        Assert.Contains(TestingSeeds.BookNineteenEightyFourId.ToString(), body);
    }

    [Fact]
    public async Task Cancel_ThenGetById_ShowsCancelledState()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var employeeClient = await factory.LoginAsEmployeeAsync();

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.BookFellowshipId,
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await customerClient.PostAsync($"/api/reservations/{id}/cancel", null);

        var getRes = await employeeClient.GetAsync($"/api/reservations/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("Cancelled", body);
    }

    [Fact]
    public async Task Cancel_ByDifferentCustomer_Returns403()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        // Create a second customer
        var createUserRes = await adminClient.PostAsJsonAsync("/api/users", new
        {
            Name = "Other",
            Surname = "Customer",
            Email = "other.customer@library.test",
            Password = TestingSeeds.DefaultPassword,
        });
        createUserRes.EnsureSuccessStatusCode();
        var otherUserId = System.Text.Json.JsonDocument.Parse(await createUserRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        // Give them Customer role
        await adminClient.PutAsJsonAsync($"/api/users/{otherUserId}/roles", new
        {
            UserId = otherUserId,
            Role = "Customer",
        });

        // Alice creates a reservation for herself
        var aliceClient = await factory.LoginAsCustomerAsync();
        var createRes = await aliceClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.MagazineNatGeoId,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        // Other customer tries to cancel Alice's reservation
        var otherClient = await factory.LoginAsAsync("other.customer@library.test");
        var cancelRes = await otherClient.PostAsync($"/api/reservations/{id}/cancel", null);

        Assert.Equal(HttpStatusCode.Forbidden, cancelRes.StatusCode);
    }

    [Fact]
    public async Task GetAll_FilteredByState_Active_ReturnsActiveOnly()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/reservations?state=Active");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.DoesNotContain("\"state\":\"Cancelled\"", body);
    }

    [Fact]
    public async Task Cancel_NonExistentReservation_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsync($"/api/reservations/{Guid.NewGuid()}/cancel", null);

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task GetById_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/reservations/{TestingSeeds.ReservationActiveId}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/reservations/{TestingSeeds.ReservationActiveId}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Cancel_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsync($"/api/reservations/{TestingSeeds.ReservationActiveId}/cancel", null);

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/reservations");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task Cancel_AlreadyCancelledReservation_ReturnsNonSuccess()
    {
        var customerClient = await factory.LoginAsCustomerAsync();

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.BookNineteenEightyFourId,
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await customerClient.PostAsync($"/api/reservations/{id}/cancel", null);
        var secondCancel = await customerClient.PostAsync($"/api/reservations/{id}/cancel", null);

        Assert.False(secondCancel.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, secondCancel.StatusCode);
    }

    [Fact]
    public async Task Create_NonExistentTitleId_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = Guid.NewGuid(),
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Create_NonExistentUserId_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/reservations", new
        {
            UserId = Guid.NewGuid(),
            TitleId = TestingSeeds.BookNineteenEightyFourId,
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithAvailableCopy_DecreasesAvailableCopies()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var anonymousClient = factory.CreateAnonymousClient();

        var before = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{TestingSeeds.BookFellowshipId}/availability");
        Assert.NotNull(before);
        Assert.Equal(1, before!.AvailableCopies);

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.BookFellowshipId,
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);

        var after = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{TestingSeeds.BookFellowshipId}/availability");
        Assert.NotNull(after);
        Assert.Equal(0, after!.AvailableCopies);
    }

    [Fact]
    public async Task Cancel_ReservedCopy_RestoresAvailableCopies()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var anonymousClient = factory.CreateAnonymousClient();

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = TestingSeeds.BookFellowshipId,
        });
        createRes.EnsureSuccessStatusCode();
        var reservationId = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var reserved = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{TestingSeeds.BookFellowshipId}/availability");
        Assert.NotNull(reserved);
        Assert.Equal(0, reserved!.AvailableCopies);

        var cancelRes = await customerClient.PostAsync($"/api/reservations/{reservationId}/cancel", null);
        Assert.Equal(HttpStatusCode.NoContent, cancelRes.StatusCode);

        var afterCancel = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{TestingSeeds.BookFellowshipId}/availability");
        Assert.NotNull(afterCancel);
        Assert.Equal(1, afterCancel!.AvailableCopies);
    }

    private sealed class TitleAvailabilityDto
    {
        public Guid TitleId { get; set; }
        public int TotalCopies { get; set; }
        public int AvailableCopies { get; set; }
    }
}
