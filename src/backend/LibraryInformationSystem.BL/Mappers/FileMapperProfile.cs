using LibraryInformationSystem.BL.Models.File;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class FileMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<FileEntity, FileDetailModel>();
    }
}
