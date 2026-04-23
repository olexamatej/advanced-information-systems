using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.DAL.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/roles")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class RolesController(RoleManager<RoleEntity> roleManager) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll()
    {
        var roles = roleManager.Roles
            .Select(r => new { r.Id, r.Name })
            .ToList();
        return Ok(roles);
    }
}
