using MySqlConnector;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
var frontendOrigin = builder.Configuration["Frontend:Origin"] ?? "http://localhost:3000";

builder.Services.AddOpenApi();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy
            .WithOrigins(frontendOrigin)
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();

app.MapGet("/api/health", async (CancellationToken cancellationToken) =>
{
    try
    {
        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(cancellationToken);

        await using var command = new MySqlCommand("SELECT 1", connection);
        await command.ExecuteScalarAsync(cancellationToken);

        return Results.Ok(new ApiHealthResponse(
            Status: "ok",
            Database: "reachable",
            TimeUtc: DateTime.UtcNow,
            Error: null));
    }
    catch (Exception ex)
    {
        return Results.Ok(new ApiHealthResponse(
            Status: "degraded",
            Database: "unreachable",
            TimeUtc: DateTime.UtcNow,
            Error: ex.Message));
    }
});

app.Run();

internal record ApiHealthResponse(string Status, string Database, DateTime TimeUtc, string? Error);
