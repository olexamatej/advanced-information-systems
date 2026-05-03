using System.Collections.Concurrent;
using LibraryInformationSystem.DAL.FileProviders;

namespace LibraryInformationSystem.Api.Tests;

public class InMemoryObjectStorageProvider : IObjectStorageProvider
{
    private readonly ConcurrentDictionary<string, byte[]> _store = new();

    private static string Key(string bucket, string obj) => $"{bucket}/{obj}";

    public Task<string> GeneratePresignedUrlAsync(string bucketName, string objectName, TimeSpan expiration, bool write = false)
        => Task.FromResult($"http://test-storage/{bucketName}/{objectName}");

    public Task<bool> UploadObjectAsync(string bucketName, string objectName, Stream content)
    {
        using var ms = new MemoryStream();
        content.CopyTo(ms);
        _store[Key(bucketName, objectName)] = ms.ToArray();
        return Task.FromResult(true);
    }

    public Task<bool> ObjectExistsAsync(string bucketName, string objectName)
        => Task.FromResult(_store.ContainsKey(Key(bucketName, objectName)));

    public Task DeleteObjectAsync(string bucketName, string objectName)
    {
        _store.TryRemove(Key(bucketName, objectName), out _);
        return Task.CompletedTask;
    }

    public void Clear() => _store.Clear();

    public Task<Stream> GetFileStream(string bucketName, string objectName)
    {
        if (_store.TryGetValue(Key(bucketName, objectName), out var data))
            return Task.FromResult<Stream>(new MemoryStream(data));
        throw new FileNotFoundException($"Object '{objectName}' not found in bucket '{bucketName}'.");
    }
}
