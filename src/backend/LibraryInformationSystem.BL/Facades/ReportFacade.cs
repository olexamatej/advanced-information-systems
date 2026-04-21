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

        var titles = await unitOfWork.GetRepository<TitleEntity>().Get().ToListAsync();
        var copies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().ToListAsync();
        var users = await unitOfWork.GetUserManager().Users.ToListAsync();
        var borrowQuery = unitOfWork.GetRepository<BorrowEntity>().Get();
        if (since.HasValue) borrowQuery = borrowQuery.Where(b => b.BorrowTimeStamp >= since.Value);
        var borrows = await borrowQuery.ToListAsync();
        var fines = await unitOfWork.GetRepository<FineEntity>().Get().ToListAsync();

        var genreCounts = Enum.GetValues<Genre>()
            .Select(g => new GenreCountModel { Genre = g.ToString(), Count = titles.Count(t => t.Genre == g) })
            .Where(g => g.Count > 0)
            .OrderByDescending(g => g.Count)
            .ToList();

        var borrowCountsByTitle = borrows
            .GroupBy(b => b.PhysicalCopyId)
            .ToDictionary(g => g.Key, g => g.Count());

        var copyTitleMap = copies.ToDictionary(c => c.Id, c => c.TitleId);

        var mostBorrowed = borrows
            .Where(b => copyTitleMap.ContainsKey(b.PhysicalCopyId))
            .GroupBy(b => copyTitleMap[b.PhysicalCopyId])
            .Select(g => new { TitleId = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(5)
            .Select(x =>
            {
                var title = titles.FirstOrDefault(t => t.Id == x.TitleId);
                return new MostBorrowedTitleModel
                {
                    TitleId = x.TitleId,
                    TitleName = title?.TitleName ?? string.Empty,
                    Type = title is BookEntity ? "Book" : "Magazine",
                    BorrowCount = x.Count,
                };
            })
            .ToList();

        var now = DateTime.UtcNow;

        return new LibraryStatisticsModel
        {
            TotalTitles = titles.Count,
            TotalBooks = titles.OfType<BookEntity>().Count(),
            TotalMagazines = titles.OfType<MagazineEntity>().Count(),
            TotalCopies = copies.Count,
            AvailableCopies = copies.Count(c => c.State == PhysicalCopyState.Available),
            BorrowedCopies = copies.Count(c => c.State == PhysicalCopyState.Borrowed),
            ReservedCopies = copies.Count(c => c.State == PhysicalCopyState.Reserved),
            DamagedCopies = copies.Count(c => c.State == PhysicalCopyState.Damaged),
            LostCopies = copies.Count(c => c.State == PhysicalCopyState.Lost),
            TotalUsers = users.Count,
            ActiveUsers = users.Count(u => !u.UserBanned),
            BannedUsers = users.Count(u => u.UserBanned),
            TotalBorrows = borrows.Count,
            ActiveBorrows = borrows.Count(b => b.BorrowState == BorrowState.Active),
            OverdueBorrows = borrows.Count(b => b.BorrowState == BorrowState.Active && b.DueDate < now),
            TotalFines = fines.Count,
            UnpaidFinesCount = fines.Count(f => !f.Paid),
            TotalUnpaidAmount = fines.Where(f => !f.Paid).Sum(f => f.Amount),
            TotalPaidAmount = fines.Where(f => f.Paid).Sum(f => f.Amount),
            GenreCounts = genreCounts,
            MostBorrowedTitles = mostBorrowed,
        };
    }

    public async Task<AdminDashboardModel> GetAdminDashboardAsync()
    {
        var users = await unitOfWork.GetUserManager().Users.ToListAsync();
        var titles = await unitOfWork.GetRepository<TitleEntity>().Get().CountAsync();
        var copies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get().CountAsync();
        var now = DateTime.UtcNow;
        var borrows = await unitOfWork.GetRepository<BorrowEntity>().Get().ToListAsync();
        var fines = await unitOfWork.GetRepository<FineEntity>().Get().Where(f => !f.Paid).ToListAsync();

        return new AdminDashboardModel
        {
            TotalUsers = users.Count,
            BannedUsers = users.Count(u => u.UserBanned),
            TotalTitles = titles,
            TotalCopies = copies,
            ActiveBorrows = borrows.Count(b => b.BorrowState == BorrowState.Active),
            OverdueBorrows = borrows.Count(b => b.BorrowState == BorrowState.Active && b.DueDate < now),
            UnpaidFinesCount = fines.Count,
            TotalUnpaidAmount = fines.Sum(f => f.Amount),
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
