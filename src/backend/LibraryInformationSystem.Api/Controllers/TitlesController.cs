using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Title;
using LibraryInformationSystem.Common.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/inventory/titles")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class TitlesController(ITitleFacade facade, IPhysicalCopyFacade copyFacade) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Genre? genre, [FromQuery] string? search)
        => Ok(await facade.GetAllAsync(genre, search));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [HttpPost("books")]
    public async Task<IActionResult> CreateBook([FromBody] BookCreateModel model)
    {
        var created = await facade.CreateBookAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPost("magazines")]
    public async Task<IActionResult> CreateMagazine([FromBody] MagazineCreateModel model)
    {
        var created = await facade.CreateMagazineAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] TitleUpdateModel model)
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

    [HttpGet("{id:guid}/copies")]
    public async Task<IActionResult> GetCopies(Guid id)
        => Ok(await copyFacade.GetAllAsync(id));
}
