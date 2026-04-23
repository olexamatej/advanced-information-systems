namespace LibraryInformationSystem.BL.Models.Report;

public class AdminDashboardModel
{
    public int TotalUsers { get; set; }
    public int BannedUsers { get; set; }
    public int TotalTitles { get; set; }
    public int TotalCopies { get; set; }
    public int ActiveBorrows { get; set; }
    public int OverdueBorrows { get; set; }
    public int UnpaidFinesCount { get; set; }
    public double TotalUnpaidAmount { get; set; }
}
