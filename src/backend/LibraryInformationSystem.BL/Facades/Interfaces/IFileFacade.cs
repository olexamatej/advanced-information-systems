using LibraryInformationSystem.BL.Models.File;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IFileFacade
{
    Task<FileDetailModel?> GetByIdAsync(Guid id);

    /// <summary>
    /// Creates a FileEntity record and returns its detail along with a presigned PUT URL for the client to upload directly to storage.
    /// </summary>
    Task<(FileDetailModel Detail, string PresignedUploadUrl)> CreateAsync(FileUploadRequestModel model);

    Task DeleteAsync(Guid id);
}
