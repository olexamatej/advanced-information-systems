using System.Security.Claims;
using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Reservation;
using LibraryInformationSystem.Common.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReservationsController(
    IReservationFacade facade,
    IAuthorizationService authorizationService) : ControllerBase
{
    private Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private bool IsStaff =>
        User.IsInRole(Roles.Admin) || User.IsInRole(Roles.Employee);
    [Authorize(Roles = Roles.AdminOrEmployee)]
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? userId, [FromQuery] ReservationState? state)
        => Ok(await facade.GetAllAsync(userId, state));

    [Authorize(Roles = Roles.AdminOrEmployee)]
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ReservationCreateModel model)
    {
        if (model.UserId == Guid.Empty || !IsStaff)
            model.UserId = CurrentUserId;

        var created = await facade.CreateAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPost("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id)
    {
        var reservation = await facade.GetByIdAsync(id);
        if (reservation is null) return NotFound();

        var auth = await authorizationService.AuthorizeAsync(
            User, new ReservationOwner(reservation.User?.Id ?? Guid.Empty), new OwnerOrStaffRequirement());

        if (!auth.Succeeded) return Forbid();

        await facade.CancelAsync(id);
        return NoContent();
    }

    private record ReservationOwner(Guid OwnerId) : IOwnedResource;
}
