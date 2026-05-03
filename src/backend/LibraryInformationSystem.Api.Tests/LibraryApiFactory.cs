using LibraryInformationSystem.DAL;
using LibraryInformationSystem.DAL.FileProviders;
using LibraryInformationSystem.DAL.Seeds;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;

namespace LibraryInformationSystem.Api.Tests;

public class LibraryApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly SemaphoreSlim _resetLock = new(1, 1);
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:16-alpine")
        .Build();

    async Task IAsyncLifetime.InitializeAsync()
    {
        await _postgres.StartAsync();

        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
        await db.Database.MigrateAsync();
        await new TestingSeeds().SeedAsync(db);
    }

    public async Task ResetDatabaseAsync()
    {
        await _resetLock.WaitAsync();
        try
        {
            using var scope = Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
            await db.Database.ExecuteSqlRawAsync("""
                TRUNCATE TABLE
                    "Fines",
                    "Borrows",
                    "Reservations",
                    "PhysicalCopies",
                    "AuthorEntityTitleEntity",
                    "Titles",
                    "Authors",
                    "Files",
                    "AspNetUserRoles",
                    "AspNetUserClaims",
                    "AspNetUserLogins",
                    "AspNetUserTokens",
                    "AspNetRoleClaims",
                    "AspNetUsers",
                    "AspNetRoles"
                RESTART IDENTITY CASCADE;
                """);
            await new TestingSeeds().SeedAsync(db);

            if (scope.ServiceProvider.GetRequiredService<IObjectStorageProvider>() is InMemoryObjectStorageProvider storage)
                storage.Clear();
        }
        finally
        {
            _resetLock.Release();
        }
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Swap database
            var descriptors = services
                .Where(d => d.ServiceType == typeof(DbContextOptions<LibraryDbContext>))
                .ToList();
            foreach (var d in descriptors)
                services.Remove(d);

            services.AddDbContext<LibraryDbContext>(opts =>
                opts.UseNpgsql(_postgres.GetConnectionString()));

            // Swap object storage with in-memory implementation
            var storageDescriptor = services.SingleOrDefault(d => d.ServiceType == typeof(IObjectStorageProvider));
            if (storageDescriptor is not null)
                services.Remove(storageDescriptor);

            services.AddSingleton<IObjectStorageProvider, InMemoryObjectStorageProvider>();

            var emailDescriptor = services.SingleOrDefault(d => d.ServiceType == typeof(IEmailSender));
            if (emailDescriptor is not null)
                services.Remove(emailDescriptor);

            services.AddSingleton<InMemoryEmailSender>();
            services.AddSingleton<IEmailSender>(provider => provider.GetRequiredService<InMemoryEmailSender>());
        });
    }

    public HttpClient CreateAnonymousClient() =>
        CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

    public async Task<HttpClient> LoginAsAsync(string email)
    {
        var client = CreateAnonymousClient();
        var res = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = email,
            Password = TestingSeeds.DefaultPassword,
            RememberMe = false,
        });
        res.EnsureSuccessStatusCode();
        return client;
    }

    public Task<HttpClient> LoginAsAdminAsync() => LoginAsAsync("carol@library.test");
    public Task<HttpClient> LoginAsEmployeeAsync() => LoginAsAsync("bob@library.test");
    public Task<HttpClient> LoginAsCustomerAsync() => LoginAsAsync("alice@library.test");

    public InMemoryEmailSender GetEmailSender() =>
        Services.GetRequiredService<InMemoryEmailSender>();

    async Task IAsyncLifetime.DisposeAsync()
    {
        await _postgres.DisposeAsync();
    }
}
