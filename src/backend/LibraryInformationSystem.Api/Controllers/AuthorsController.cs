using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Author;
using LibraryInformationSystem.BL.Models.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthorsController(IAuthorFacade facade) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] PageQueryModel query)
        => Ok(await facade.GetAllAsync(query));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<AuthorDetailModel>> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [Authorize(Roles = Roles.AdminOrEmployee)]
    [HttpPost]
    public async Task<ActionResult<AuthorDetailModel>> Create([FromBody] AuthorCreateModel model)
    {
        var created = await facade.CreateAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [Authorize(Roles = Roles.AdminOrEmployee)]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<AuthorDetailModel>> Update(Guid id, [FromBody] AuthorUpdateModel model)
    {
        if (model.Id == Guid.Empty)
            model.Id = id;
        if (id != model.Id) return BadRequest("Route id does not match body id.");
        var updated = await facade.UpdateAsync(model);
        return Ok(updated);
    }

    [Authorize(Roles = Roles.AdminOrEmployee)]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        await facade.DeleteAsync(id);
        return NoContent();
    }
}
