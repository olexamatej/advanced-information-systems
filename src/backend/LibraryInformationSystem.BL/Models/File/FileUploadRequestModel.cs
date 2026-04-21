namespace LibraryInformationSystem.BL.Models.File;

public class FileUploadRequestModel
{
    public required string FileName { get; set; }
    public required string FileType { get; set; }
    public Guid? OwnerId { get; set; }
}
