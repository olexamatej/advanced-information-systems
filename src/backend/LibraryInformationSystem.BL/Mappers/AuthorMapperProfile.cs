using LibraryInformationSystem.BL.Models.Author;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class AuthorMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<AuthorEntity, AuthorListModel>();
        config.NewConfig<AuthorEntity, AuthorDetailModel>();

        config.NewConfig<AuthorCreateModel, AuthorEntity>();

        config.NewConfig<AuthorUpdateModel, AuthorEntity>();
    }
}
