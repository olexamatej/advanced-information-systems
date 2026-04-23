using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;

namespace LibraryInformationSystem.DAL.Entities;

public class AuthorEntity : IEntity
{
    public Guid Id { get; set; }
    public required string Name { get; init; }
    public required string Surname { get; init; }

    public ICollection<TitleEntity> Titles { get; set; } = [];
}

public class AuthorEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<AuthorEntity, AuthorEntity>();
    }
}