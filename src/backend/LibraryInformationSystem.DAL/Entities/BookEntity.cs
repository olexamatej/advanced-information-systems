using Mapster;

namespace LibraryInformationSystem.DAL.Entities;

public class BookEntity : TitleEntity
{
    public required string Isbn { get; set; }
}


public class BookEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<BookEntity, BookEntity>().MaxDepth(1);
    }
}