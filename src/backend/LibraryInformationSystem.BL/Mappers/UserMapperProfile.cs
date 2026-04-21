using LibraryInformationSystem.BL.Models.User;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class UserMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        // Roles are loaded separately via UserManager and set on the model in the facade
        config.NewConfig<UserEntity, UserListModel>()
            .Map(dest => dest.Email, src => src.Email ?? string.Empty)
            .Ignore(dest => dest.Roles);

        config.NewConfig<UserEntity, UserDetailModel>()
            .Map(dest => dest.Email, src => src.Email ?? string.Empty)
            .Ignore(dest => dest.Roles);

        config.NewConfig<UserUpdateModel, UserEntity>();
    }
}
