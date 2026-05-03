using System.Security.Claims;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Borrow;
using LibraryInformationSystem.BL.Models.Fine;
using LibraryInformationSystem.BL.Models.Reservation;
using LibraryInformationSystem.BL.Models.User;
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

        var borrows = await borrowFacade.GetAllAsync(new BorrowListQueryModel { UserId = userId, State = BorrowState.Active, PageSize = 1 });
        var reservations = await reservationFacade.GetAllAsync(new ReservationListQueryModel { UserId = userId, State = ReservationState.Active, PageSize = 1 });
        var unpaidFineAmount = await fineFacade.GetUnpaidAmountAsync(userId);

        return Ok(new
        {
            User = user,
            ActiveBorrowCount = borrows.Total,
            ActiveReservationCount = reservations.Total,
            UnpaidFineAmount = unpaidFineAmount,
        });
    }

    [HttpPatch("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UserUpdateModel model)
    {
        var userId = CurrentUserId;

        if (model.Id != Guid.Empty && model.Id != userId)
            return BadRequest("Body id does not match authenticated user.");

        model.Id = userId;
        return Ok(await userFacade.UpdateAsync(model));
    }

    [HttpGet("borrows")]
    public async Task<IActionResult> Borrows([FromQuery] BorrowListQueryModel query)
    {
        query.UserId = CurrentUserId;
        return Ok(await borrowFacade.GetAllAsync(query));
    }

    [HttpGet("reservations")]
    public async Task<IActionResult> Reservations([FromQuery] ReservationListQueryModel query)
    {
        query.UserId = CurrentUserId;
        return Ok(await reservationFacade.GetAllAsync(query));
    }

    [HttpGet("fines")]
    public async Task<IActionResult> Fines([FromQuery] FineListQueryModel query)
    {
        query.UserId = CurrentUserId;
        return Ok(await fineFacade.GetAllAsync(query));
    }

    [HttpPost("fines/pay")]
    public async Task<IActionResult> PayFines([FromBody] PayFinesRequest? request)
    {
        var userId = CurrentUserId;
        var requestedFineIds = request?.FineIds;
        var targets = await fineFacade.GetUnpaidAsync(userId, requestedFineIds);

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
