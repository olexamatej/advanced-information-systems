using LibraryInformationSystem.BL.Models.Common;

namespace LibraryInformationSystem.BL.Models.User;

public class UserListQueryModel : PageQueryModel
{
    public string? Search { get; set; }
    public bool? Banned { get; set; }
    public string? Role { get; set; }
}
