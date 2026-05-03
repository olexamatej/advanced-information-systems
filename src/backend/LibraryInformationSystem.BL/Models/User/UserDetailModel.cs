namespace LibraryInformationSystem.BL.Models.User;

public class UserDetailModel : IUserStats
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required string Surname { get; set; }
    public required string Email { get; set; }
    public bool UserBanned { get; set; }
    public IList<string> Roles { get; set; } = [];
    public int ActiveBorrows { get; set; }
    public int TotalBorrows { get; set; }
    public int OverdueBorrows { get; set; }
    public int ActiveReservations { get; set; }
    public double UnpaidFines { get; set; }
}
