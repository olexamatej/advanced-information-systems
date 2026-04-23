using LibraryInformationSystem.DAL;
using LibraryInformationSystem.DAL.FileProviders;
using LibraryInformationSystem.DAL.Options;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.Api.Services;

public class OrphanedFileCleanupService(
    IServiceScopeFactory scopeFactory,
    ILogger<OrphanedFileCleanupService> logger,
    MinioOptions minioOptions) : BackgroundService
{
    // Files older than this with no title referencing them are considered orphaned.
    // Must be longer than the presigned URL lifetime (currently 15 min) so an
    // in-flight upload is never deleted before the client can use the URL.
    private static readonly TimeSpan GracePeriod = TimeSpan.FromMinutes(30);
    private static readonly TimeSpan RunInterval = TimeSpan.FromHours(1);
    private string BucketName => minioOptions.BucketName;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(RunInterval);
        while (!stoppingToken.IsCancellationRequested && await timer.WaitForNextTickAsync(stoppingToken))
        {
            await RunCleanupAsync(stoppingToken);
        }
    }

    public async Task RunCleanupAsync(CancellationToken ct = default)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
        var storage = scope.ServiceProvider.GetRequiredService<IObjectStorageProvider>();

        var cutoff = DateTime.UtcNow - GracePeriod;

        var orphans = await db.Files
            .Where(f => f.UploadDate < cutoff)
            .Where(f => !db.Titles.Any(t => t.CoverImageId == f.Id))
            .ToListAsync(ct);

        if (orphans.Count == 0)
            return;

        logger.LogInformation("Orphaned file cleanup: found {Count} candidate(s)", orphans.Count);

        foreach (var file in orphans)
        {
            try
            {
                await storage.DeleteObjectAsync(BucketName, file.Key);
            }
            catch (Exception ex)
            {
                // The object may never have been uploaded — still remove the DB record.
                logger.LogWarning(ex,
                    "Could not delete storage object for file {FileId} (key: {Key}); removing DB record anyway",
                    file.Id, file.Key);
            }

            db.Files.Remove(file);
            logger.LogInformation("Removed orphaned file {FileId} (key: {Key})", file.Id, file.Key);
        }

        await db.SaveChangesAsync(ct);
    }
}
