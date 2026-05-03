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

        var totalTitlesTask = titleRepo.CountAsync();
        var totalBooksTask = titleRepo.OfType<BookEntity>().CountAsync();
        var totalMagazinesTask = titleRepo.OfType<MagazineEntity>().CountAsync();
        var totalCopiesTask = copyRepo.CountAsync();
        var availableCopiesTask = copyRepo.CountAsync(c => c.State == PhysicalCopyState.Available);
        var borrowedCopiesTask = copyRepo.CountAsync(c => c.State == PhysicalCopyState.Borrowed);
        var reservedCopiesTask = copyRepo.CountAsync(c => c.State == PhysicalCopyState.Reserved);
        var damagedCopiesTask = copyRepo.CountAsync(c => c.State == PhysicalCopyState.Damaged);
        var lostCopiesTask = copyRepo.CountAsync(c => c.State == PhysicalCopyState.Lost);
        var totalUsersTask = userManager.Users.CountAsync();
        var activeUsersTask = userManager.Users.CountAsync(u => !u.UserBanned);
        var bannedUsersTask = userManager.Users.CountAsync(u => u.UserBanned);

        await Task.WhenAll(
            totalTitlesTask, totalBooksTask, totalMagazinesTask,
            totalCopiesTask, availableCopiesTask, borrowedCopiesTask,
            reservedCopiesTask, damagedCopiesTask, lostCopiesTask,
            totalUsersTask, activeUsersTask, bannedUsersTask);

        var borrowQuery = unitOfWork.GetRepository<BorrowEntity>().Get();
        if (since.HasValue) borrowQuery = borrowQuery.Where(b => b.BorrowTimeStamp >= since.Value);

        var totalBorrowsTask = borrowQuery.CountAsync();
        var activeBorrowsTask = borrowQuery.CountAsync(b => b.BorrowState == BorrowState.Active);
        var overdueBorrowsTask = borrowQuery.CountAsync(b => b.BorrowState == BorrowState.Active && b.DueDate < now);

        var fineQuery = unitOfWork.GetRepository<FineEntity>().Get();
        var totalFinesTask = fineQuery.CountAsync();
        var unpaidFinesCountTask = fineQuery.CountAsync(f => !f.Paid);
        var totalUnpaidAmountTask = fineQuery.Where(f => !f.Paid).SumAsync(f => (double?)f.Amount);
        var totalPaidAmountTask = fineQuery.Where(f => f.Paid).SumAsync(f => (double?)f.Amount);

        await Task.WhenAll(
            totalBorrowsTask, activeBorrowsTask, overdueBorrowsTask,
            totalFinesTask, unpaidFinesCountTask, totalUnpaidAmountTask, totalPaidAmountTask);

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

        var mostBorrowedIds = mostBorrowed.Select(m => m.PhysicalCopyId).ToList();
        var copiesLookup = mostBorrowedIds.Count > 0
            ? await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
                .Include(c => c.Title)
                .Where(c => mostBorrowedIds.Contains(c.Id))
                .ToDictionaryAsync(c => c.Id)
            : new Dictionary<Guid, PhysicalCopyEntity>();

        var mostBorrowedModels = new List<MostBorrowedTitleModel>();
        foreach (var item in mostBorrowed)
        {
            if (copiesLookup.TryGetValue(item.PhysicalCopyId, out var copy) && copy.Title is not null)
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
            TotalTitles = totalTitlesTask.Result,
            TotalBooks = totalBooksTask.Result,
            TotalMagazines = totalMagazinesTask.Result,
            TotalCopies = totalCopiesTask.Result,
            AvailableCopies = availableCopiesTask.Result,
            BorrowedCopies = borrowedCopiesTask.Result,
            ReservedCopies = reservedCopiesTask.Result,
            DamagedCopies = damagedCopiesTask.Result,
            LostCopies = lostCopiesTask.Result,
            TotalUsers = totalUsersTask.Result,
            ActiveUsers = activeUsersTask.Result,
            BannedUsers = bannedUsersTask.Result,
            TotalBorrows = totalBorrowsTask.Result,
            ActiveBorrows = activeBorrowsTask.Result,
            OverdueBorrows = overdueBorrowsTask.Result,
            TotalFines = totalFinesTask.Result,
            UnpaidFinesCount = unpaidFinesCountTask.Result,
            TotalUnpaidAmount = totalUnpaidAmountTask.Result ?? 0,
            TotalPaidAmount = totalPaidAmountTask.Result ?? 0,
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
