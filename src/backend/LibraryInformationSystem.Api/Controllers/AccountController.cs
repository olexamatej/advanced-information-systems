using System.Security.Claims;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.Common.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/account")]
[Authorize]
public class AccountController(
    IUserFacade userFacade,
    IBorrowFacade borrowFacade,
    IReservationFacade reservationFacade,
    IFineFacade fineFacade) : ControllerBase
{
    private Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("summary")]
    public async Task<IActionResult> Summary()
    {
        var userId = CurrentUserId;

        var user = await userFacade.GetByIdAsync(userId);
        if (user is null) return NotFound();

        var borrows = await borrowFacade.GetAllAsync(userId: userId, state: BorrowState.Active);
        var reservations = await reservationFacade.GetAllAsync(userId: userId, state: ReservationState.Active);
        var fines = await fineFacade.GetAllAsync(userId: userId, paid: false);

        return Ok(new
        {
            User = user,
            ActiveBorrowCount = borrows.Count(),
            ActiveReservationCount = reservations.Count(),
            UnpaidFineAmount = fines.Sum(f => f.Amount),
        });
    }

    [HttpGet("borrows")]
    public async Task<IActionResult> Borrows([FromQuery] BorrowState? state)
    {
        var borrows = (await borrowFacade.GetAllAsync(userId: CurrentUserId, state: state)).ToList();

        var items = await Task.WhenAll(borrows.Select(async borrow =>
        {
            var detail = await borrowFacade.GetByIdAsync(borrow.Id);

            return new
            {
                borrow.Id,
                borrow.UserId,
                borrow.PhysicalCopyId,
                borrow.IssuedByEmployeeId,
                borrow.ReceivedByEmployeeId,
                borrow.BorrowTimeStamp,
                borrow.DueDate,
                borrow.BorrowState,
                borrow.ReturnState,
                TitleName = detail?.PhysicalCopy?.TitleName,
            };
        }));

        return Ok(items);
    }

    [HttpGet("reservations")]
    public async Task<IActionResult> Reservations([FromQuery] ReservationState? state)
        => Ok(await reservationFacade.GetAllAsync(userId: CurrentUserId, state: state));

    [HttpGet("fines")]
    public async Task<IActionResult> Fines([FromQuery] bool? paid)
        => Ok(await fineFacade.GetAllAsync(userId: CurrentUserId, paid: paid));

    [HttpPost("fines/pay")]
    public async Task<IActionResult> PayFines([FromBody] PayFinesRequest request)
    {
        var userId = CurrentUserId;
        var unpaid = await fineFacade.GetAllAsync(userId: userId, paid: false);

        var targets = request.FineIds is { Count: > 0 }
            ? unpaid.Where(f => request.FineIds.Contains(f.Id)).ToList()
            : unpaid.ToList();

        var paidIds = new List<Guid>();
        var totalPaid = 0.0;

        foreach (var fine in targets)
        {
            await fineFacade.PayAsync(fine.Id);
            paidIds.Add(fine.Id);
            totalPaid += fine.Amount;
        }

        return Ok(new { PaidFineIds = paidIds, TotalPaid = totalPaid });
    }
}

public record PayFinesRequest(List<Guid>? FineIds);
