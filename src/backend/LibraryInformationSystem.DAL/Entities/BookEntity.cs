namespace LibraryInformationSystem.DAL.Entities;

public class BookEntity : TitleEntity
{
    public required string Isbn { get; set; }
}
