namespace LibraryInformationSystem.BL.Models.File;

public class FileDetailModel
{
    public Guid Id { get; set; }
    public required string Url { get; set; }
    public required string Key { get; set; }
    public required string FileType { get; set; }
    public DateTime UploadDate { get; set; }
    public Guid? OwnerId { get; set; }
}
