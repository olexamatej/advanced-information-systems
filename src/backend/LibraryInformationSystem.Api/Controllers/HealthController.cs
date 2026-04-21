using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Catalog;
using LibraryInformationSystem.Common.Enums;
using Microsoft.AspNetCore.Mvc;


namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{

    [HttpGet]
    public ActionResult<string> Live()
    {
        return Ok("alive");
    }
}