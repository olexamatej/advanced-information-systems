using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.File;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class FilesController(IFileFacade facade) : ControllerBase
{
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var model = await facade.GetByIdAsync(id);
        return model is null ? NotFound() : Ok(model);
    }

    /// <summary>
    /// Creates a file record and returns a presigned URL the client uses to upload the file directly to storage.
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] FileUploadRequestModel model)
    {
        var (detail, presignedUrl) = await facade.CreateAsync(model);
        return CreatedAtAction(nameof(GetById), new { id = detail.Id }, new
        {
            File = detail,
            PresignedUploadUrl = presignedUrl,
        });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await facade.DeleteAsync(id);
        return NoContent();
    }
}
