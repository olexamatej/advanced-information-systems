using System.Security.Claims;
using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Borrow;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class BorrowsController(IBorrowFacade facade) : ControllerBase
{
    private Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] BorrowListQueryModel query)
        => Ok(await facade.GetAllAsync(query));

    [HttpGet("overdue")]
    public async Task<IActionResult> GetOverdue([FromQuery] PageQueryModel query)
        => Ok(await facade.GetOverdueAsync(query));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] BorrowCreateModel model)
    {
        var created = await facade.CreateAsync(model, CurrentUserId);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPost("{id:guid}/return")]
    public async Task<IActionResult> Return(Guid id, [FromBody] BorrowReturnModel model)
    {
        var updated = await facade.ReturnAsync(id, model, CurrentUserId);
        return Ok(updated);
    }
}
