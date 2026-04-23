namespace LibraryInformationSystem.BL.Models.User;

public class UserDetailModel
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required string Surname { get; set; }
    public required string Email { get; set; }
    public bool UserBanned { get; set; }
    public IList<string> Roles { get; set; } = [];
}
