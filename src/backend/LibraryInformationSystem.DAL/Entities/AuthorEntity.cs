using LibraryInformationSystem.DAL.Entities.Interfaces;

namespace LibraryInformationSystem.DAL.Entities;

public class AuthorEntity : IEntity
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required string Surname { get; set; }

    public ICollection<TitleEntity> Titles { get; set; } = [];
}
