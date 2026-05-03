using System.Net;
using System.Net.Http.Json;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL;
using LibraryInformationSystem.DAL.Seeds;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class ReservationTests(LibraryApiFactory factory) : ApiTestBase(factory)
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
    public async Task Create_WithCustomerAndOnlyTitleId_UsesCurrentUser()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/reservations", new
        {
            TitleId = TestingSeeds.MagazineNatGeoId,
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var id = System.Text.Json.JsonDocument.Parse(await res.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var accountReservations = await client.GetAsync("/api/account/reservations?state=Active");
        var body = await accountReservations.Content.ReadAsStringAsync();
        Assert.Equal(HttpStatusCode.OK, accountReservations.StatusCode);
        Assert.Contains(id.ToString(), body);
        Assert.Contains(TestingSeeds.UserCustomerId.ToString(), body);
    }

    [Fact]
    public async Task Create_WithEmployeeAndOnlyTitleId_UsesCurrentUser()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/reservations", new
        {
            TitleId = TestingSeeds.MagazineNatGeoId,
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var id = System.Text.Json.JsonDocument.Parse(await res.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var getRes = await client.GetAsync($"/api/reservations/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Equal(HttpStatusCode.OK, getRes.StatusCode);
        Assert.Contains(TestingSeeds.UserEmployeeId.ToString(), body);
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
        var titleId = await CreateBookWithCopiesAsync(employeeClient, copyCount: 1);

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = titleId,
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
        var employeeClient = await factory.LoginAsEmployeeAsync();
        var anonymousClient = factory.CreateAnonymousClient();
        var titleId = await CreateBookWithCopiesAsync(employeeClient, copyCount: 1);

        var before = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{titleId}/availability");
        Assert.NotNull(before);
        Assert.Equal(1, before!.AvailableCopies);

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = titleId,
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);

        var after = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{titleId}/availability");
        Assert.NotNull(after);
        Assert.Equal(0, after!.AvailableCopies);
    }

    [Fact]
    public async Task Cancel_ReservedCopy_RestoresAvailableCopies()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var employeeClient = await factory.LoginAsEmployeeAsync();
        var anonymousClient = factory.CreateAnonymousClient();
        var titleId = await CreateBookWithCopiesAsync(employeeClient, copyCount: 1);

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = titleId,
        });
        createRes.EnsureSuccessStatusCode();
        var reservationId = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var reserved = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{titleId}/availability");
        Assert.NotNull(reserved);
        Assert.Equal(0, reserved!.AvailableCopies);

        var cancelRes = await customerClient.PostAsync($"/api/reservations/{reservationId}/cancel", null);
        Assert.Equal(HttpStatusCode.NoContent, cancelRes.StatusCode);

        var afterCancel = await anonymousClient.GetFromJsonAsync<TitleAvailabilityDto>(
            $"/api/catalog/titles/{titleId}/availability");
        Assert.NotNull(afterCancel);
        Assert.Equal(1, afterCancel!.AvailableCopies);
    }

    [Fact]
    public async Task Create_WhenAllCopiesAreBorrowed_ReturnsNonSuccess()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var employeeClient = await factory.LoginAsEmployeeAsync();
        var titleId = await CreateBookWithCopiesAsync(employeeClient, copyCount: 0);
        var copyId = await CreateCopyAsync(employeeClient, titleId, PhysicalCopyState.Available);

        var borrowRes = await employeeClient.PostAsJsonAsync("/api/borrows", new
        {
            UserId = TestingSeeds.UserCustomerId,
            PhysicalCopyId = copyId,
            DueDate = DateTime.UtcNow.AddDays(14),
        });
        borrowRes.EnsureSuccessStatusCode();

        var reservationRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = titleId,
        });

        Assert.False(reservationRes.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, reservationRes.StatusCode);
    }

    [Fact]
    public async Task Create_WhenAllNonBorrowedCopiesAreReserved_ReturnsNonSuccess()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var employeeClient = await factory.LoginAsEmployeeAsync();
        var titleId = await CreateBookWithCopiesAsync(employeeClient, copyCount: 1);

        var firstReservationRes = await employeeClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserEmployeeId,
            TitleId = titleId,
        });
        firstReservationRes.EnsureSuccessStatusCode();

        var secondReservationRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = titleId,
        });

        Assert.False(secondReservationRes.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, secondReservationRes.StatusCode);
    }

    [Fact]
    public async Task Create_SetsExpiryDateToOneWeek()
    {
        var customerClient = await factory.LoginAsCustomerAsync();
        var employeeClient = await factory.LoginAsEmployeeAsync();
        var titleId = await CreateBookWithCopiesAsync(employeeClient, copyCount: 1);

        var createRes = await customerClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = titleId,
        });
        createRes.EnsureSuccessStatusCode();

        var body = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync()).RootElement;
        var reservedAt = body.GetProperty("reservationTimeStamp").GetDateTime();
        var expiryDate = body.GetProperty("expiryDate").GetDateTime();

        Assert.Equal(TimeSpan.FromDays(7), expiryDate - reservedAt);
    }

    [Fact]
    public async Task GetById_ExpiredReservation_IsMarkedExpired()
    {
        var employeeClient = await factory.LoginAsEmployeeAsync();
        var titleId = await CreateBookWithCopiesAsync(employeeClient, copyCount: 1);

        var createRes = await employeeClient.PostAsJsonAsync("/api/reservations", new
        {
            UserId = TestingSeeds.UserCustomerId,
            TitleId = titleId,
        });
        createRes.EnsureSuccessStatusCode();
        var reservationId = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await ForceReservationTimestampAsync(reservationId, DateTime.UtcNow.AddDays(-8));

        var getRes = await employeeClient.GetAsync($"/api/reservations/{reservationId}");
        getRes.EnsureSuccessStatusCode();
        var body = await getRes.Content.ReadAsStringAsync();

        Assert.Contains("Expired", body);
    }

    private sealed class TitleAvailabilityDto
    {
        public Guid TitleId { get; set; }
        public int TotalCopies { get; set; }
        public int AvailableCopies { get; set; }
    }

    private async Task<Guid> CreateBookWithCopiesAsync(HttpClient employeeClient, int copyCount)
    {
        var isbnSuffix = Guid.NewGuid().ToString("N")[..13];
        var createTitleRes = await employeeClient.PostAsJsonAsync("/api/inventory/titles", new
        {
            TitleName = $"Reservation Test {Guid.NewGuid():N}",
            Type = "Book",
            Genre = 0,
            PublicationDate = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 100,
            Isbn = isbnSuffix,
            AuthorIds = new[] { TestingSeeds.AuthorOrwellId },
        });
        createTitleRes.EnsureSuccessStatusCode();
        var titleId = System.Text.Json.JsonDocument.Parse(await createTitleRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        for (var index = 0; index < copyCount; index++)
        {
            await CreateCopyAsync(employeeClient, titleId, PhysicalCopyState.Available);
        }

        return titleId;
    }

    private static async Task<Guid> CreateCopyAsync(HttpClient employeeClient, Guid titleId, PhysicalCopyState state)
    {
        var createCopyRes = await employeeClient.PostAsJsonAsync("/api/inventory/copies", new
        {
            TitleId = titleId,
            PurchaseDate = DateTime.UtcNow.AddDays(-1),
            State = state,
        });
        createCopyRes.EnsureSuccessStatusCode();

        return System.Text.Json.JsonDocument.Parse(await createCopyRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();
    }

    private async Task ForceReservationTimestampAsync(Guid reservationId, DateTime timestamp)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
        var entity = await db.Reservations.FirstAsync(reservation => reservation.Id == reservationId);
        entity.ReservationTimeStamp = timestamp;
        await db.SaveChangesAsync();
    }
}
