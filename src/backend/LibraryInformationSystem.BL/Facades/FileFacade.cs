using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.File;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.FileProviders;
using LibraryInformationSystem.DAL.UnitOfWork;
using LibraryInformationSystem.DAL.Options;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class FileFacade(
    IUnitOfWork unitOfWork,
    IMapper mapper,
    IObjectStorageProvider storageProvider,
    MinioOptions minioOptions) : IFileFacade
{
    private string BucketName => minioOptions.BucketName;

    public async Task<FileDetailModel?> GetByIdAsync(Guid id)
    {
        
        var entity = await unitOfWork.GetRepository<FileEntity>().Get()
            .FirstOrDefaultAsync(f => f.Id == id);
        return entity is null ? null : mapper.Map<FileDetailModel>(entity);
    }

    public async Task<(FileDetailModel Detail, string PresignedUploadUrl)> CreateAsync(FileUploadRequestModel model)
    {
        var key = $"{Guid.NewGuid()}/{model.FileName}";
        var url = await storageProvider.GeneratePresignedUrlAsync(BucketName, key, TimeSpan.FromMinutes(15), write: true);

        
        var entity = new FileEntity
        {
            Id = Guid.NewGuid(),
            Key = key,
            Url = url,
            FileType = model.FileType,
            OwnerId = model.OwnerId,
            UploadDate = DateTime.UtcNow,
        };

        var created = await unitOfWork.GetRepository<FileEntity>().InsertAsync(entity);
        await unitOfWork.CommitAsync();

        return (mapper.Map<FileDetailModel>(created), url);
    }

    public async Task DeleteAsync(Guid id)
    {
        
        var entity = await unitOfWork.GetRepository<FileEntity>().Get()
            .FirstOrDefaultAsync(f => f.Id == id)
            ?? throw new KeyNotFoundException($"File {id} not found.");

        await storageProvider.DeleteObjectAsync(BucketName, entity.Key);
        await unitOfWork.GetRepository<FileEntity>().DeleteAsync(id);
        await unitOfWork.CommitAsync();
    }
}
