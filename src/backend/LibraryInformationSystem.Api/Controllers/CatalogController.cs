using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Catalog;
using LibraryInformationSystem.Common.Enums;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/catalog/titles")]
public class CatalogController(ITitleFacade facade) : ControllerBase
{
    [HttpGet("/api/catalog/meta")]
    public IActionResult GetMeta() => Ok(new CatalogMetaModel
    {
        Genres = Enum.GetNames<Genre>().ToList(),
    });

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Genre? genre, [FromQuery] string? search)
        => Ok(await facade.GetAllAsync(genre, search));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    [HttpGet("{id:guid}/availability")]
    public async Task<IActionResult> GetAvailability(Guid id)
    {
        var model = await facade.GetAvailabilityAsync(id);
        return model is null ? NotFound() : Ok(model);
    }
}
