namespace LibraryInformationSystem.BL.Models.User;

public class UserRoleUpdateModel
{
    public Guid UserId { get; set; }
    public required string Role { get; set; }
}
