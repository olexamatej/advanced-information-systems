using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Report;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class ReportFacade(IUnitOfWork unitOfWork) : IReportFacade
{
    public async Task<LibraryStatisticsModel> GetLibraryStatisticsAsync(string? range = null)
    {
        var since = RangeSince(range);

        var now = DateTime.UtcNow;
        var totalTitles = await unitOfWork.GetRepository<TitleEntity>().Get().CountAsync();
        var totalBooks = await unitOfWork.GetRepository<TitleEntity>().Get().OfType<BookEntity>().CountAsync();
        var totalMagazines = await unitOfWork.GetRepository<TitleEntity>().Get().OfType<MagazineEntity>().CountAsync();
        var totalCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync();
        var availableCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync(c => c.State == PhysicalCopyState.Available);
        var borrowedCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync(c => c.State == PhysicalCopyState.Borrowed);
        var reservedCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync(c => c.State == PhysicalCopyState.Reserved);
        var damagedCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync(c => c.State == PhysicalCopyState.Damaged);
        var lostCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync(c => c.State == PhysicalCopyState.Lost);
        var totalUsers = await unitOfWork.GetUserManager().Users.CountAsync();
        var activeUsers = await unitOfWork.GetUserManager().Users.CountAsync(u => !u.UserBanned);
        var bannedUsers = await unitOfWork.GetUserManager().Users.CountAsync(u => u.UserBanned);

        var borrowQuery = unitOfWork.GetRepository<BorrowEntity>().Get();
        if (since.HasValue) borrowQuery = borrowQuery.Where(b => b.BorrowTimeStamp >= since.Value);
        var totalBorrows = await borrowQuery.CountAsync();
        var activeBorrows = await borrowQuery.CountAsync(b => b.BorrowState == BorrowState.Active);
        var overdueBorrows = await borrowQuery.CountAsync(b => b.BorrowState == BorrowState.Active && b.DueDate < now);

        var fineQuery = unitOfWork.GetRepository<FineEntity>().Get();
        var totalFines = await fineQuery.CountAsync();
        var unpaidFinesCount = await fineQuery.CountAsync(f => !f.Paid);
        var totalUnpaidAmount = await fineQuery.Where(f => !f.Paid).SumAsync(f => (double?)f.Amount) ?? 0;
        var totalPaidAmount = await fineQuery.Where(f => f.Paid).SumAsync(f => (double?)f.Amount) ?? 0;

        var genreCounts = await unitOfWork.GetRepository<TitleEntity>().Get()
            .GroupBy(t => t.Genre)
            .Select(g => new GenreCountModel { Genre = g.Key.ToString(), Count = g.Count() })
            .Where(g => g.Count > 0)
            .OrderByDescending(g => g.Count)
            .ToListAsync();

        var mostBorrowed = await borrowQuery
            .GroupBy(b => b.PhysicalCopyId)
            .Select(g => new { PhysicalCopyId = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(5)
            .ToListAsync();

        var mostBorrowedModels = new List<MostBorrowedTitleModel>();
        foreach (var item in mostBorrowed)
        {
            var copy = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
                .Include(c => c.Title)
                .FirstOrDefaultAsync(c => c.Id == item.PhysicalCopyId);
            if (copy?.Title is not null)
            {
                mostBorrowedModels.Add(new MostBorrowedTitleModel
                {
                    TitleId = copy.TitleId,
                    TitleName = copy.Title.TitleName,
                    Type = copy.Title is BookEntity ? "Book" : "Magazine",
                    BorrowCount = item.Count,
                });
            }
        }

        return new LibraryStatisticsModel
        {
            TotalTitles = totalTitles,
            TotalBooks = totalBooks,
            TotalMagazines = totalMagazines,
            TotalCopies = totalCopies,
            AvailableCopies = availableCopies,
            BorrowedCopies = borrowedCopies,
            ReservedCopies = reservedCopies,
            DamagedCopies = damagedCopies,
            LostCopies = lostCopies,
            TotalUsers = totalUsers,
            ActiveUsers = activeUsers,
            BannedUsers = bannedUsers,
            TotalBorrows = totalBorrows,
            ActiveBorrows = activeBorrows,
            OverdueBorrows = overdueBorrows,
            TotalFines = totalFines,
            UnpaidFinesCount = unpaidFinesCount,
            TotalUnpaidAmount = totalUnpaidAmount,
            TotalPaidAmount = totalPaidAmount,
            GenreCounts = genreCounts,
            MostBorrowedTitles = mostBorrowedModels,
        };
    }

    public async Task<AdminDashboardModel> GetAdminDashboardAsync()
    {
        var totalUsers = await unitOfWork.GetUserManager().Users.CountAsync();
        var bannedUsers = await unitOfWork.GetUserManager().Users.CountAsync(u => u.UserBanned);
        var totalTitles = await unitOfWork.GetRepository<TitleEntity>().Get().CountAsync();
        var totalCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync();
        var now = DateTime.UtcNow;
        var activeBorrows = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .CountAsync(b => b.BorrowState == BorrowState.Active);
        var overdueBorrows = await unitOfWork.GetRepository<BorrowEntity>().Get()
            .CountAsync(b => b.BorrowState == BorrowState.Active && b.DueDate < now);
        var unpaidFinesCount = await unitOfWork.GetRepository<FineEntity>().Get()
            .CountAsync(f => !f.Paid);
        var totalUnpaidAmount = await unitOfWork.GetRepository<FineEntity>().Get()
            .Where(f => !f.Paid)
            .SumAsync(f => (double?)f.Amount) ?? 0;

        return new AdminDashboardModel
        {
            TotalUsers = totalUsers,
            BannedUsers = bannedUsers,
            TotalTitles = totalTitles,
            TotalCopies = totalCopies,
            ActiveBorrows = activeBorrows,
            OverdueBorrows = overdueBorrows,
            UnpaidFinesCount = unpaidFinesCount,
            TotalUnpaidAmount = totalUnpaidAmount,
        };
    }

    private static DateTime? RangeSince(string? range) => range switch
    {
        "week" => DateTime.UtcNow.AddDays(-7),
        "month" => DateTime.UtcNow.AddMonths(-1),
        "year" => DateTime.UtcNow.AddYears(-1),
        _ => null,
    };
}
