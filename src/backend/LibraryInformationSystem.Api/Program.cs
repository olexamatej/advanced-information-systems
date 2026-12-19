using System.Reflection;
using Amazon.S3;
using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.Api.Services;
using LibraryInformationSystem.Common.Exceptions;
using Scalar.AspNetCore;
using LibraryInformationSystem.BL.Extensions;
using Microsoft.AspNetCore.Authorization;
using LibraryInformationSystem.BL.Installers;
using LibraryInformationSystem.DAL;
using LibraryInformationSystem.DAL.Extensions;
using LibraryInformationSystem.DAL.Migrators;
using LibraryInformationSystem.DAL.Seeders;
using LibraryInformationSystem.DAL.Seeds;
using LibraryInformationSystem.DAL.FileProviders;
using LibraryInformationSystem.DAL.Installers;
using LibraryInformationSystem.DAL.Options;
using LibraryInformationSystem.Infrastructure.FileProviders;
using LibraryInformationSystem.Infrastructure.Options;
using LibraryInformationSystem.Infrastructure.Services;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;
using Mapster;
using MapsterMapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");

var frontendOptions = builder.Configuration.GetSection("Frontend").Get<FrontendOptions>() ?? new FrontendOptions();
var frontendOrigin = frontendOptions.Origin;

var demoSeedPassword = builder.Configuration["DemoSeedPassword"];
builder.Services.AddScoped<IDataSeeder>(_ => string.IsNullOrWhiteSpace(demoSeedPassword)
    ? new TestingSeeds()
    : new TestingSeeds(demoSeedPassword));
builder.Services.Configure<FrontendOptions>(builder.Configuration.GetSection("Frontend"));
builder.Services.Configure<EmailOptions>(builder.Configuration.GetSection("Email"));

// DAL
var dalOptions = new DALOptions
{
    ConnectionString = connectionString,
    DbContextOptionsBuilder = options => options.UseNpgsql(connectionString),
    SeedData = !string.IsNullOrWhiteSpace(demoSeedPassword),
};
builder.Services.AddSingleton(dalOptions);
builder.Services.AddInstaller<DALInstaller>(dalOptions);

// BL (registers UnitOfWorkFactory, Mapster IMapper, all facades)
builder.Services.AddInstaller<BLInstaller>();

// Storage (MinIO via S3-compatible API)
var s3Config = new AmazonS3Config
{
    ServiceURL = builder.Configuration["Minio:ServiceUrl"] ?? "http://localhost:9000",
    ForcePathStyle = true,
};
builder.Services.AddSingleton<IAmazonS3>(_ =>
{
    var accessKey = builder.Configuration["Minio:AccessKey"];
    var secretKey = builder.Configuration["Minio:SecretKey"];
    if (string.IsNullOrWhiteSpace(accessKey) || string.IsNullOrWhiteSpace(secretKey))
        throw new InvalidOperationException("Set Minio__AccessKey and Minio__SecretKey.");

    return new AmazonS3Client(new Amazon.Runtime.BasicAWSCredentials(accessKey, secretKey), s3Config);
});
builder.Services.AddSingleton<IObjectStorageProvider, S3ObjectStorageProvider>();
builder.Services.AddSingleton(new MinioOptions
{
    BucketName = builder.Configuration["Minio:BucketName"] ?? "library",
});
builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
builder.Services.AddScoped<IPasswordResetLinkFactory, PasswordResetLinkFactory>();

builder.Services.AddSingleton(provider =>
{
    var config = TypeAdapterConfig.GlobalSettings;
    config.Scan(typeof(Program).Assembly);
    return config;
});
    
builder.Services.AddScoped<IMapper, ServiceMapper>();


// Authentication
builder.Services.AddAuthentication(IdentityConstants.ApplicationScheme)
    .AddCookie(IdentityConstants.ApplicationScheme, o =>
    {
        o.Cookie.HttpOnly = true;
        o.Cookie.SameSite = SameSiteMode.Lax;
        o.ExpireTimeSpan = TimeSpan.FromDays(30);
        o.SlidingExpiration = true;
        o.Events.OnRedirectToLogin = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        o.Events.OnRedirectToAccessDenied = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    });

// API
builder.Services.AddHttpContextAccessor();
builder.Services.AddAuthorization();
builder.Services.AddScoped<IAuthorizationHandler, OwnerOrStaffHandler>();
builder.Services.AddOpenApi();
builder.Services.AddControllers()
    .AddJsonOptions(o =>
        o.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter()));
builder.Services.AddHostedService<OrphanedFileCleanupService>();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy
            .WithOrigins(frontendOrigin)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var migrator = scope.ServiceProvider.GetRequiredService<IDbMigrator>();
    await migrator.Migrate();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseExceptionHandler(errApp => errApp.Run(async ctx =>
{
    var feature = ctx.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature>();
    var ex = feature?.Error;

    var (status, body) = ex switch
    {
        DomainException d => (StatusCodes.Status400BadRequest,
            new { errors = d.Errors }),
        UnauthorizedAccessException => (StatusCodes.Status401Unauthorized,
            new { errors = (IReadOnlyList<string>)["Unauthorized."] }),
        KeyNotFoundException k => (StatusCodes.Status404NotFound,
            new { errors = (IReadOnlyList<string>)[k.Message] }),
        Microsoft.EntityFrameworkCore.DbUpdateException dbEx => (StatusCodes.Status422UnprocessableEntity,
            new { errors = (IReadOnlyList<string>)[dbEx.InnerException?.Message ?? dbEx.Message] }),
        _ => (StatusCodes.Status500InternalServerError,
            new { errors = (IReadOnlyList<string>)["An unexpected error occurred."] }),
    };

    ctx.Response.StatusCode = status;
    ctx.Response.ContentType = "application/json";
    await ctx.Response.WriteAsJsonAsync(body);
}));

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

internal record ApiHealthResponse(string Status, string Database, DateTime TimeUtc, string? Error);

public partial class Program;
