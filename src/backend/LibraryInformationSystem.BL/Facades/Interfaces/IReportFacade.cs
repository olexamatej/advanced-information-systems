using LibraryInformationSystem.BL.Models.Report;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IReportFacade
{
    Task<LibraryStatisticsModel> GetLibraryStatisticsAsync(string? range = null);
    Task<AdminDashboardModel> GetAdminDashboardAsync();
}
