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
        var titleRepo = unitOfWork.GetRepository<TitleEntity>().Get();
        var copyRepo = unitOfWork.GetRepository<PhysicalCopyEntity>().Get();
        var userManager = unitOfWork.GetUserManager();

        var totalTitles = await titleRepo.CountAsync();
        var totalBooks = await titleRepo.OfType<BookEntity>().CountAsync();
        var totalMagazines = await titleRepo.OfType<MagazineEntity>().CountAsync();
        var totalCopies = await copyRepo.CountAsync(c => c.State != PhysicalCopyState.Lost);
        var availableCopies = await copyRepo.CountAsync(c => c.State == PhysicalCopyState.Available);
        var borrowedCopies = await copyRepo.CountAsync(c => c.State == PhysicalCopyState.Borrowed);
        var reservedCopies = await copyRepo.CountAsync(c => c.State == PhysicalCopyState.Reserved);
        var damagedCopies = await copyRepo.CountAsync(c => c.State == PhysicalCopyState.Damaged);
        var lostCopies = await copyRepo.CountAsync(c => c.State == PhysicalCopyState.Lost);
        var activeReservations = await unitOfWork.GetRepository<ReservationEntity>().Get()
            .CountAsync(r =>
                r.State == ReservationState.Active &&
                r.ReservationTimeStamp > now - ReservationRules.ExpiryWindow);
        var totalUsers = await userManager.Users.CountAsync();
        var activeUsers = await userManager.Users.CountAsync(u => !u.UserBanned);
        var bannedUsers = await userManager.Users.CountAsync(u => u.UserBanned);

        var borrowQuery = unitOfWork.GetRepository<BorrowEntity>().Get();
        if (since.HasValue) borrowQuery = borrowQuery.Where(b => b.BorrowTimeStamp >= since.Value);

        var totalBorrows = await borrowQuery.CountAsync();
        var activeBorrows = await borrowQuery.CountAsync(b => b.BorrowState == BorrowState.Active);
        var overdueBorrows = await borrowQuery.CountAsync(b => b.BorrowState == BorrowState.Active && b.DueDate < now);

        var fineQuery = unitOfWork.GetRepository<FineEntity>().Get();
        var totalFines = await fineQuery.CountAsync();
        var unpaidFinesCount = await fineQuery.CountAsync(f => !f.Paid);
        var totalUnpaidAmount = await fineQuery.Where(f => !f.Paid).SumAsync(f => (double?)f.Amount);
        var totalPaidAmount = await fineQuery.Where(f => f.Paid).SumAsync(f => (double?)f.Amount);

        var genreCounts = await unitOfWork.GetRepository<TitleEntity>().Get()
            .GroupBy(t => t.Genre)
            .Select(g => new GenreCountModel { Genre = g.Key.ToString(), Count = g.Count() })
            .Where(g => g.Count > 0)
            .OrderByDescending(g => g.Count)
            .ToListAsync();

        var mostBorrowed = await borrowQuery
            .Where(b => b.PhysicalCopy != null)
            .GroupBy(b => b.PhysicalCopy!.TitleId)
            .Select(g => new { TitleId = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(5)
            .ToListAsync();

        var mostBorrowedIds = mostBorrowed.Select(m => m.TitleId).ToList();
        var titlesLookup = mostBorrowedIds.Count > 0
            ? await unitOfWork.GetRepository<TitleEntity>().Get()
                .Where(t => mostBorrowedIds.Contains(t.Id))
                .ToDictionaryAsync(t => t.Id)
            : new Dictionary<Guid, TitleEntity>();

        var mostBorrowedModels = new List<MostBorrowedTitleModel>();
        foreach (var item in mostBorrowed)
        {
            if (titlesLookup.TryGetValue(item.TitleId, out var title))
            {
                mostBorrowedModels.Add(new MostBorrowedTitleModel
                {
                    TitleId = title.Id,
                    TitleName = title.TitleName,
                    Type = title is BookEntity ? "Book" : "Magazine",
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
            ActiveReservations = activeReservations,
            TotalFines = totalFines,
            UnpaidFinesCount = unpaidFinesCount,
            TotalUnpaidAmount = totalUnpaidAmount ?? 0,
            TotalPaidAmount = totalPaidAmount ?? 0,
            GenreCounts = genreCounts,
            MostBorrowedTitles = mostBorrowedModels,
        };
    }

    public async Task<AdminDashboardModel> GetAdminDashboardAsync()
    {
        var totalUsers = await unitOfWork.GetUserManager().Users.CountAsync();
        var bannedUsers = await unitOfWork.GetUserManager().Users.CountAsync(u => u.UserBanned);
        var totalTitles = await unitOfWork.GetRepository<TitleEntity>().Get().CountAsync();
        var totalCopies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .CountAsync(c => c.State != PhysicalCopyState.Lost);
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
