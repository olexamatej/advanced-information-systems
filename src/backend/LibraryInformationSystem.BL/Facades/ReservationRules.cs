using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

internal static class ReservationRules
{
    public static readonly TimeSpan ExpiryWindow = TimeSpan.FromDays(7);

    public static DateTime? ComputeExpiry(ReservationEntity entity)
        => entity.State == ReservationState.Active
            ? entity.ReservationTimeStamp.Add(ExpiryWindow)
            : null;

    public static int CountAvailableCopies(int reservableCopyCount, int activeReservationCount)
        => Math.Max(0, reservableCopyCount - activeReservationCount);

    public static int CountAvailableCopies(TitleEntity title, int activeReservationCount)
    {
        var reservableCopyCount = title.PhysicalCopies.Count(copy =>
            copy.State == PhysicalCopyState.Available || copy.State == PhysicalCopyState.Reserved);

        return CountAvailableCopies(reservableCopyCount, activeReservationCount);
    }

    public static async Task<int> CountReservableCopiesAsync(IUnitOfWork unitOfWork, Guid titleId)
        => await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .CountAsync(copy =>
                copy.TitleId == titleId &&
                (copy.State == PhysicalCopyState.Available || copy.State == PhysicalCopyState.Reserved));

    public static async Task<int> CountActiveReservationsAsync(IUnitOfWork unitOfWork, Guid titleId, DateTime utcNow)
        => await unitOfWork.GetRepository<ReservationEntity>().Get()
            .CountAsync(reservation =>
                reservation.TitleId == titleId &&
                reservation.State == ReservationState.Active &&
                reservation.ReservationTimeStamp > utcNow - ExpiryWindow);

    public static async Task<Dictionary<Guid, int>> GetActiveReservationCountsByTitleAsync(
        IUnitOfWork unitOfWork,
        IEnumerable<Guid> titleIds,
        DateTime utcNow)
    {
        var titleIdList = titleIds.Distinct().ToList();
        if (titleIdList.Count == 0)
        {
            return new Dictionary<Guid, int>();
        }

        return await unitOfWork.GetRepository<ReservationEntity>().Get()
            .Where(reservation =>
                titleIdList.Contains(reservation.TitleId) &&
                reservation.State == ReservationState.Active &&
                reservation.ReservationTimeStamp > utcNow - ExpiryWindow)
            .GroupBy(reservation => reservation.TitleId)
            .ToDictionaryAsync(group => group.Key, group => group.Count());
    }

    public static async Task<ReservationEntity?> GetActiveReservationForUserAndTitleAsync(
        IUnitOfWork unitOfWork,
        Guid userId,
        Guid titleId,
        DateTime utcNow)
        => await unitOfWork.GetRepository<ReservationEntity>().Get(true)
            .Where(reservation =>
                reservation.UserId == userId &&
                reservation.TitleId == titleId &&
                reservation.State == ReservationState.Active &&
                reservation.ReservationTimeStamp > utcNow - ExpiryWindow)
            .OrderBy(reservation => reservation.ReservationTimeStamp)
            .FirstOrDefaultAsync();

    public static async Task<bool> ExpireReservationsAsync(
        IUnitOfWork unitOfWork,
        DateTime utcNow,
        Guid? titleId = null)
    {
        var query = unitOfWork.GetRepository<ReservationEntity>().Get(true)
            .Where(reservation =>
                reservation.State == ReservationState.Active &&
                reservation.ReservationTimeStamp <= utcNow - ExpiryWindow);

        if (titleId.HasValue)
        {
            query = query.Where(reservation => reservation.TitleId == titleId.Value);
        }

        var expiredReservations = await query.ToListAsync();
        if (expiredReservations.Count == 0)
        {
            return false;
        }

        foreach (var reservation in expiredReservations)
        {
            reservation.State = ReservationState.Expired;
        }

        foreach (var group in expiredReservations.GroupBy(reservation => reservation.TitleId))
        {
            await ReconcileReservedCopiesAsync(
                unitOfWork,
                group.Key,
                excludedReservationIds: group.Select(reservation => reservation.Id).ToHashSet());
        }

        return true;
    }

    public static async Task ReconcileReservedCopiesAsync(
        IUnitOfWork unitOfWork,
        Guid titleId,
        HashSet<Guid>? excludedReservationIds = null)
    {
        var utcNow = DateTime.UtcNow;
        var activeReservationsQuery = unitOfWork.GetRepository<ReservationEntity>().Get()
            .Where(reservation =>
                reservation.TitleId == titleId &&
                reservation.State == ReservationState.Active &&
                reservation.ReservationTimeStamp > utcNow - ExpiryWindow);

        if (excludedReservationIds != null && excludedReservationIds.Count > 0)
        {
            activeReservationsQuery = activeReservationsQuery
                .Where(reservation => !excludedReservationIds.Contains(reservation.Id));
        }

        var activeReservationCount = await activeReservationsQuery.CountAsync();

        var copies = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get(true)
            .Where(copy => copy.TitleId == titleId)
            .OrderBy(copy => copy.PurchaseDate)
            .ThenBy(copy => copy.Id)
            .ToListAsync();

        var reservableCopies = copies
            .Where(copy => copy.State == PhysicalCopyState.Available || copy.State == PhysicalCopyState.Reserved)
            .ToList();

        var desiredReservedCount = Math.Min(activeReservationCount, reservableCopies.Count);
        var currentReservedCopies = reservableCopies
            .Where(copy => copy.State == PhysicalCopyState.Reserved)
            .ToList();

        if (currentReservedCopies.Count < desiredReservedCount)
        {
            var copiesToReserve = reservableCopies
                .Where(copy => copy.State == PhysicalCopyState.Available)
                .Take(desiredReservedCount - currentReservedCopies.Count);

            foreach (var copy in copiesToReserve)
            {
                copy.State = PhysicalCopyState.Reserved;
            }
        }
        else if (currentReservedCopies.Count > desiredReservedCount)
        {
            foreach (var copy in currentReservedCopies.Take(currentReservedCopies.Count - desiredReservedCount))
            {
                copy.State = PhysicalCopyState.Available;
            }
        }
    }
}
