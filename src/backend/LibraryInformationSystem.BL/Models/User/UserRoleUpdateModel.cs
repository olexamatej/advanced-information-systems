namespace LibraryInformationSystem.BL.Models.User;

public class UserRoleUpdateModel
{
    public Guid UserId { get; set; }
    public IList<string> RoleNames { get; set; } = [];

    public string? Role
    {
        get => RoleNames.FirstOrDefault();
        set => RoleNames = string.IsNullOrWhiteSpace(value) ? [] : [value];
    }
}
