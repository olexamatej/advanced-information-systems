namespace LibraryInformationSystem.Api.Tests;

public abstract class ApiTestBase(LibraryApiFactory factory) : IAsyncLifetime
{
    public Task InitializeAsync() => factory.ResetDatabaseAsync();

    public Task DisposeAsync() => Task.CompletedTask;
}
