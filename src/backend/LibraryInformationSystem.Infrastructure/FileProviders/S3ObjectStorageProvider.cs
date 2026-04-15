using System.Net;
using Amazon.S3;
using Amazon.S3.Model;
using LibraryInformationSystem.DAL.FileProviders;
using Microsoft.Extensions.Logging;

namespace LibraryInformationSystem.Infrastructure.FileProviders;

public class S3ObjectStorageProvider : IObjectStorageProvider
{
    private readonly IAmazonS3 _s3client;
    private readonly ILogger<S3ObjectStorageProvider> _logger;
    public S3ObjectStorageProvider(IAmazonS3 s3client,ILogger<S3ObjectStorageProvider> logger)
    {
        _s3client = s3client;
        _logger = logger;
    }
    
    public async Task<string> GeneratePresignedUrlAsync(string bucketName, string objectName, TimeSpan expiration, bool write = false)
    {
        string urlString = string.Empty;
        try
        {
            var request = new GetPreSignedUrlRequest()
            {
                BucketName = bucketName,
                Key = objectName,
                Verb = write ? HttpVerb.PUT : HttpVerb.GET,
                Expires = DateTime.UtcNow.Add(expiration),
            };
            urlString = await _s3client.GetPreSignedURLAsync(request);
        }
        catch (AmazonS3Exception ex)
        {
            _logger.LogError($"Error:'{ex.Message}'");
        }

        return urlString;
    }

    public async Task<bool> UploadObjectAsync(string bucketName, string objectName, Stream content)
    {
        try
        {
            var putRequest = new PutObjectRequest
            {
                BucketName = bucketName,
                Key = objectName,
                InputStream = content,
                ServerSideEncryptionMethod = ServerSideEncryptionMethod.AES256,
            };
            var putResponse = await _s3client.PutObjectAsync(putRequest);
            return putResponse.HttpStatusCode == HttpStatusCode.OK;
        }
        catch (AmazonS3Exception ex)
        {
            _logger.LogError($"Error: '{ex.Message}' when writing an object");
            return false;
        }
    }
    
    public async Task<bool> ObjectExistsAsync(string bucketName, string objectName)
    {
        try
        {
            await _s3client.GetObjectMetadataAsync(bucketName, objectName);
            return true;
        }
        catch (AmazonS3Exception ex) when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            return false;
        }
    }

    public async Task DeleteObjectAsync(string bucketName, string objectName)
    {
        await _s3client.DeleteObjectAsync(bucketName, objectName);
    }

    public async Task<Stream> GetFileStream(string bucketName, string objectName)
    {
        var response = await _s3client.GetObjectAsync(bucketName, objectName);
        return response.ResponseStream;
    }
}