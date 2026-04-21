using Mapster;

namespace LibraryInformationSystem.DAL.Entities;

public class MagazineEntity : TitleEntity
{
    public required string Issn { get; set; }
}

public class MagazineEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<MagazineEntity, MagazineEntity>().MaxDepth(1);
    }
}