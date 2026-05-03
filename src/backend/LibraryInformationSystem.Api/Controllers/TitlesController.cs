using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.PhysicalCopy;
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
    public async Task<IActionResult> GetAll([FromQuery] TitleListQueryModel query)
        => Ok(await facade.GetAllAsync(query));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }
    
    

    [HttpPost]
    public async Task<ActionResult<TitleDetailModel>> Create([FromBody] TitleCreateModel model)
    {
        var created = await facade.CreateAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] TitleUpdateModel model)
    {
        if (model.Id == Guid.Empty)
            model.Id = id;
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
    public async Task<IActionResult> GetCopies(Guid id, [FromQuery] PhysicalCopyListQueryModel query)
    {
        query.TitleId = id;
        return Ok(await copyFacade.GetAllAsync(query));
    }
}
