using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;
using Microsoft.AspNetCore.Identity;

namespace LibraryInformationSystem.DAL.Entities;

public class RoleEntity : IdentityRole<Guid>, IEntity
{
}

public class RoleEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<RoleEntity, RoleEntity>();
    }
}