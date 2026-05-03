namespace LibraryInformationSystem.BL.Models.Report;

public class LibraryStatisticsModel
{
    public int TotalTitles { get; set; }
    public int TotalBooks { get; set; }
    public int TotalMagazines { get; set; }
    public int TotalCopies { get; set; }
    public int AvailableCopies { get; set; }
    public int BorrowedCopies { get; set; }
    public int ReservedCopies { get; set; }
    public int DamagedCopies { get; set; }
    public int LostCopies { get; set; }

    public int TotalUsers { get; set; }
    public int ActiveUsers { get; set; }
    public int BannedUsers { get; set; }

    public int TotalBorrows { get; set; }
    public int ActiveBorrows { get; set; }
    public int OverdueBorrows { get; set; }
    public int ActiveReservations { get; set; }

    public int TotalFines { get; set; }
    public int UnpaidFinesCount { get; set; }
    public double TotalUnpaidAmount { get; set; }
    public double TotalPaidAmount { get; set; }

    public ICollection<GenreCountModel> GenreCounts { get; set; } = [];
    public ICollection<MostBorrowedTitleModel> MostBorrowedTitles { get; set; } = [];
}

public class GenreCountModel
{
    public required string Genre { get; set; }
    public int Count { get; set; }
}

public class MostBorrowedTitleModel
{
    public Guid TitleId { get; set; }
    public required string TitleName { get; set; }
    public required string Type { get; set; }
    public int BorrowCount { get; set; }
}
