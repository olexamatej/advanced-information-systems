using System.ComponentModel.DataAnnotations;

namespace LibraryInformationSystem.BL.Models.File;

public class FileUploadRequestModel
{
    [Required, MaxLength(255)]
    public required string FileName { get; set; }

    [Required, MaxLength(100)]
    public required string FileType { get; set; }

    public Guid? OwnerId { get; set; }
}
