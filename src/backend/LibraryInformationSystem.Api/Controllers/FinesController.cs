using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Fine;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class FinesController(IFineFacade facade) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] FineListQueryModel query)
        => Ok(await facade.GetAllAsync(query));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] FineCreateModel model)
    {
        var created = await facade.CreateAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] FineUpdateModel model)
    {
        if (model.Id == Guid.Empty)
            model.Id = id;
        if (id != model.Id) return BadRequest("Route id does not match body id.");
        var updated = await facade.UpdateAsync(model);
        return Ok(updated);
    }

    [HttpPost("{id:guid}/pay")]
    public async Task<IActionResult> Pay(Guid id)
        => Ok(await facade.PayAsync(id));

    [HttpPost("{id:guid}/waive")]
    public async Task<IActionResult> Waive(Guid id, [FromBody] FineWaiveModel model)
        => Ok(await facade.WaiveAsync(id, model));
}
