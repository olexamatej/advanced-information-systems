namespace LibraryInformationSystem.BL.Models.Author;

public class AuthorDetailModel
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required string Surname { get; set; }
}
