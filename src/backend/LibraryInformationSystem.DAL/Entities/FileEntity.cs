using LibraryInformationSystem.DAL.Entities.Interfaces;
using System.ComponentModel.DataAnnotations.Schema;
using Mapster;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.DAL.Entities;

[Index(nameof(Url), IsUnique = true)]
public class FileEntity : IEntity,IUserAuthorized
{
    public Guid Id { get; set; }
    public required string Url { get; set; }

    public required string Key { get; set; }

    public Guid? OwnerId { get; set; }
    public UserEntity? Owner { get; set; }

    public DateTime UploadDate { get; set; } = DateTime.Now;
    public required string FileType { get; set; }

    public Guid GetOwnerID() => OwnerId ?? Guid.Empty;
}

public class FileEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<FileEntity, FileEntity>();
    }
}