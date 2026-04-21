using LibraryInformationSystem.Api.Auth;
using LibraryInformationSystem.BL.Facades.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibraryInformationSystem.Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize(Roles = Roles.AdminOrEmployee)]
public class ReportsController(IReportFacade facade) : ControllerBase
{
    [HttpGet("library-statistics")]
    public async Task<IActionResult> LibraryStatistics([FromQuery] string? range)
        => Ok(await facade.GetLibraryStatisticsAsync(range));

    [HttpGet("admin-dashboard")]
    public async Task<IActionResult> AdminDashboard()
        => Ok(await facade.GetAdminDashboardAsync());
}
