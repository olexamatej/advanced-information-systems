using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.PhysicalCopy;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/inventory/copies")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class PhysicalCopiesController(IPhysicalCopyFacade facade) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] PhysicalCopyListQueryModel query)
        => Ok(await facade.GetAllAsync(query));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] PhysicalCopyCreateModel model)
    {
        var created = await facade.CreateAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] PhysicalCopyUpdateModel model)
    {
        if (id != model.Id) return BadRequest("Route id does not match body id.");
        var updated = await facade.UpdateAsync(model);
        return Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await facade.DeleteAsync(id);
        return NoContent();
    }
}
