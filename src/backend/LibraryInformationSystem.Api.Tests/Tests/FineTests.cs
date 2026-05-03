using System.Net;
using LibraryInformationSystem.DAL.Seeds;

namespace LibraryInformationSystem.Api.Tests.Tests;

[Collection("Api")]
public class FineTests(LibraryApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task GetAll_WithEmployee_ReturnsOkWithList()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/fines");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("\"items\":", body);
        Assert.Contains("\"total\":", body);
    }

    [Fact]
    public async Task GetAll_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync("/api/fines");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_FilteredByUserId_ReturnsMatchingFines()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/fines?userId={TestingSeeds.UserCustomerId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.UserCustomerId.ToString(), body);
    }

    [Fact]
    public async Task GetById_ExistingFine_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/fines/{TestingSeeds.FineUnpaidId}");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Create_ValidFine_Returns201()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 5.00,
            FineType = 0,
            Description = "Test fine from automated test",
        });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
    }

    [Fact]
    public async Task Pay_UnpaidFine_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 1.00,
            FineType = 0,
            Description = "Fine to pay",
        });
        createRes.EnsureSuccessStatusCode();
        var body = await createRes.Content.ReadAsStringAsync();
        var id = System.Text.Json.JsonDocument.Parse(body).RootElement.GetProperty("id").GetGuid();

        var payRes = await client.PostAsync($"/api/fines/{id}/pay", null);

        Assert.Equal(HttpStatusCode.OK, payRes.StatusCode);
    }

    [Fact]
    public async Task Waive_UnpaidFine_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 2.00,
            FineType = 0,
            Description = "Fine to waive",
        });
        createRes.EnsureSuccessStatusCode();
        var body = await createRes.Content.ReadAsStringAsync();
        var id = System.Text.Json.JsonDocument.Parse(body).RootElement.GetProperty("id").GetGuid();

        var waiveRes = await client.PostAsJsonAsync($"/api/fines/{id}/waive", new
        {
            Reason = "Waived for testing purposes",
        });

        Assert.Equal(HttpStatusCode.OK, waiveRes.StatusCode);
    }

    [Fact]
    public async Task GetAll_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync("/api/fines");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task GetById_UnknownFine_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync($"/api/fines/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task GetAll_FilterByPaid_False_ReturnsOnlyUnpaid()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/fines?paid=false");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.FineUnpaidId.ToString(), body);
        Assert.DoesNotContain(TestingSeeds.FinePaidId.ToString(), body);
    }

    [Fact]
    public async Task GetAll_FilterByPaid_True_ReturnsOnlyPaid()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.GetAsync("/api/fines?paid=true");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains(TestingSeeds.FinePaidId.ToString(), body);
        Assert.DoesNotContain(TestingSeeds.FineUnpaidId.ToString(), body);
    }

    [Fact]
    public async Task Update_Amount_WithAdmin_PersistsChange()
    {
        var employeeClient = await factory.LoginAsEmployeeAsync();

        var createRes = await employeeClient.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 10.00,
            FineType = 0,
            Description = "To be updated",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var adminClient = await factory.LoginAsAdminAsync();
        var patchRes = await adminClient.PatchAsJsonAsync($"/api/fines/{id}", new
        {
            Id = id,
            Amount = 25.00,
            Description = "Updated amount",
        });

        Assert.Equal(HttpStatusCode.OK, patchRes.StatusCode);
        var body = await patchRes.Content.ReadAsStringAsync();
        Assert.Contains("25", body);
    }

    [Fact]
    public async Task Update_Amount_WithEmployee_Returns403()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 5.00,
            FineType = 0,
            Description = "Should not be updatable by employee",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var patchRes = await client.PatchAsJsonAsync($"/api/fines/{id}", new
        {
            Id = id,
            Amount = 99.00,
        });

        Assert.Equal(HttpStatusCode.Forbidden, patchRes.StatusCode);
    }

    [Fact]
    public async Task Update_TwiceDifferentAmounts_SecondAmountPersists()
    {
        var employeeClient = await factory.LoginAsEmployeeAsync();
        var adminClient = await factory.LoginAsAdminAsync();

        var createRes = await employeeClient.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 5.00,
            FineType = 0,
            Description = "Double update test",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await adminClient.PatchAsJsonAsync($"/api/fines/{id}", new { Id = id, Amount = 15.00 });
        var lastPatch = await adminClient.PatchAsJsonAsync($"/api/fines/{id}", new { Id = id, Amount = 30.00 });

        Assert.Equal(HttpStatusCode.OK, lastPatch.StatusCode);
        var body = await lastPatch.Content.ReadAsStringAsync();
        Assert.Contains("30", body);
        Assert.DoesNotContain("\"amount\":15", body);
    }

    [Fact]
    public async Task Pay_ThenGetById_ShowsPaid()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 3.00,
            FineType = 0,
            Description = "Pay and verify",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        await client.PostAsync($"/api/fines/{id}/pay", null);

        var getRes = await client.GetAsync($"/api/fines/{id}");
        var body = await getRes.Content.ReadAsStringAsync();
        Assert.Contains("\"paid\":true", body);
    }

    [Fact]
    public async Task Waive_WithoutReason_ReturnsOk()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var createRes = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 4.00,
            FineType = 0,
            Description = "Waive no reason",
        });
        createRes.EnsureSuccessStatusCode();
        var id = System.Text.Json.JsonDocument.Parse(await createRes.Content.ReadAsStringAsync())
            .RootElement.GetProperty("id").GetGuid();

        var waiveRes = await client.PostAsJsonAsync($"/api/fines/{id}/waive", new { });

        Assert.Equal(HttpStatusCode.OK, waiveRes.StatusCode);
    }

    [Fact]
    public async Task Create_DifferentFineTypes_AllReturn201()
    {
        var client = await factory.LoginAsEmployeeAsync();

        foreach (var fineType in new[] { 0, 1, 2, 3 })
        {
            var res = await client.PostAsJsonAsync("/api/fines", new
            {
                BorrowId = TestingSeeds.BorrowReturnedId,
                Amount = 1.00,
                FineType = fineType,
                Description = $"Fine type {fineType}",
            });
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }
    }

    // ── Auth / RBAC ───────────────────────────────────────────────────────────

    [Fact]
    public async Task Create_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 5.00,
            FineType = 0,
            Description = "Anon fine attempt",
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Create_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = TestingSeeds.BorrowReturnedId,
            Amount = 5.00,
            FineType = 0,
            Description = "Customer fine attempt",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Pay_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsync($"/api/fines/{TestingSeeds.FineUnpaidId}/pay", null);

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Pay_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsync($"/api/fines/{TestingSeeds.FineUnpaidId}/pay", null);

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Waive_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PostAsJsonAsync($"/api/fines/{TestingSeeds.FineUnpaidId}/waive", new
        {
            Reason = "Anon waive attempt",
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Waive_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.PostAsJsonAsync($"/api/fines/{TestingSeeds.FineUnpaidId}/waive", new
        {
            Reason = "Customer waive attempt",
        });

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    [Fact]
    public async Task Update_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.PatchAsJsonAsync($"/api/fines/{TestingSeeds.FineUnpaidId}", new
        {
            Id = TestingSeeds.FineUnpaidId,
            Amount = 99.00,
        });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithoutAuth_Returns401()
    {
        var client = factory.CreateAnonymousClient();

        var res = await client.GetAsync($"/api/fines/{TestingSeeds.FineUnpaidId}");

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task GetById_WithCustomer_Returns403()
    {
        var client = await factory.LoginAsCustomerAsync();

        var res = await client.GetAsync($"/api/fines/{TestingSeeds.FineUnpaidId}");

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }

    // ── Edge cases that must not return 500 ───────────────────────────────────

    [Fact]
    public async Task Pay_AlreadyPaidFine_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsync($"/api/fines/{TestingSeeds.FinePaidId}/pay", null);

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Waive_AlreadyPaidFine_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync($"/api/fines/{TestingSeeds.FinePaidId}/waive", new
        {
            Reason = "Waiving an already paid fine",
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Pay_NonExistentFine_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsync($"/api/fines/{Guid.NewGuid()}/pay", null);

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Waive_NonExistentFine_Returns404()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync($"/api/fines/{Guid.NewGuid()}/waive", new
        {
            Reason = "Waive nonexistent",
        });

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Create_NonExistentBorrowId_ReturnsNonSuccess()
    {
        var client = await factory.LoginAsEmployeeAsync();

        var res = await client.PostAsJsonAsync("/api/fines", new
        {
            BorrowId = Guid.NewGuid(),
            Amount = 5.00,
            FineType = 0,
            Description = "Fine for non-existent borrow",
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_NonExistentFine_ReturnsNonSuccess()
    {
        var adminClient = await factory.LoginAsAdminAsync();
        var nonExistentId = Guid.NewGuid();

        var res = await adminClient.PatchAsJsonAsync($"/api/fines/{nonExistentId}", new
        {
            Id = nonExistentId,
            Amount = 10.00,
            Description = "Update non-existent",
        });

        Assert.False(res.IsSuccessStatusCode);
        Assert.NotEqual(HttpStatusCode.InternalServerError, res.StatusCode);
    }

    [Fact]
    public async Task Update_IdMismatch_Returns400()
    {
        var adminClient = await factory.LoginAsAdminAsync();

        var res = await adminClient.PatchAsJsonAsync($"/api/fines/{TestingSeeds.FineUnpaidId}", new
        {
            Id = Guid.NewGuid(),
            Amount = 10.00,
        });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }
}
