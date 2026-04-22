using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.User;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class UsersController(
    IUserFacade facade,
    IBorrowFacade borrowFacade,
    IReservationFacade reservationFacade,
    IFineFacade fineFacade) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search)
        => Ok(await facade.GetAllAsync(search));

    [Authorize(Roles = Roles.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UserCreateModel model)
    {
        var created = await facade.CreateAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UserUpdateModel model)
    {
        if (id != model.Id) return BadRequest("Route id does not match body id.");
        var updated = await facade.UpdateAsync(model);
        return Ok(updated);
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPost("{id:guid}/ban")]
    public async Task<IActionResult> Ban(Guid id)
        => Ok(await facade.SetBannedAsync(id, banned: true));

    [Authorize(Roles = Roles.Admin)]
    [HttpPost("{id:guid}/unban")]
    public async Task<IActionResult> Unban(Guid id)
        => Ok(await facade.SetBannedAsync(id, banned: false));

    [Authorize(Roles = Roles.Admin)]
    [HttpPut("{id:guid}/roles")]
    public async Task<IActionResult> UpdateRole(Guid id, [FromBody] UserRoleUpdateModel model)
    {
        if (id != model.UserId) return BadRequest("Route id does not match body UserId.");

        var validRoles = new[] { Roles.Admin, Roles.Employee, Roles.Customer };
        if (!validRoles.Contains(model.Role))
            return BadRequest($"Invalid role. Must be one of: {string.Join(", ", validRoles)}.");

        var updated = await facade.UpdateRoleAsync(model);
        return Ok(updated);
    }

    [HttpGet("{id:guid}/borrows")]
    public async Task<IActionResult> GetBorrows(Guid id)
        => Ok(await borrowFacade.GetAllAsync(userId: id));

    [HttpGet("{id:guid}/reservations")]
    public async Task<IActionResult> GetReservations(Guid id)
        => Ok(await reservationFacade.GetAllAsync(userId: id));

    [HttpGet("{id:guid}/fines")]
    public async Task<IActionResult> GetFines(Guid id)
        => Ok(await fineFacade.GetAllAsync(userId: id));
}
