using LibraryInformationSystem.BL.Models.PhysicalCopy;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class PhysicalCopyMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<PhysicalCopyEntity, PhysicalCopyListModel>()
            .Map(dest => dest.TitleName, src => src.Title != null ? src.Title.TitleName : null);

        config.NewConfig<PhysicalCopyEntity, PhysicalCopyDetailModel>()
            .Map(dest => dest.TitleName, src => src.Title != null ? src.Title.TitleName : null);

        config.NewConfig<PhysicalCopyCreateModel, PhysicalCopyEntity>();
    }
}
