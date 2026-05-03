namespace LibraryInformationSystem.BL.Models.User;

public interface IUserStats
{
    int ActiveBorrows { get; set; }
    int TotalBorrows { get; set; }
    int OverdueBorrows { get; set; }
    int ActiveReservations { get; set; }
    double UnpaidFines { get; set; }
}
