using System.Reflection;
using LibraryInformationSystem.BL.Facades;
using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using Mapster;
using MapsterMapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace LibraryInformationSystem.BL.Installers;

public class BLInstaller
{
    public void Install(IServiceCollection services)
    {
        RegisterMapster(services);
        RegisterUnitOfWork(services);
        RegisterFacades(services);
    }

    private static void RegisterMapster(IServiceCollection services)
    {
        var config = TypeAdapterConfig.GlobalSettings;
        // BL assembly — model mapper profiles
        config.Scan(Assembly.GetExecutingAssembly());
        // DAL assembly — entity-to-entity profiles (needed by Repository.UpdateAsync)
        config.Scan(typeof(AuthorEntity).Assembly);

        services.AddSingleton(config);
    }

    private static void RegisterUnitOfWork(IServiceCollection services)
    {
        services.AddScoped<IUnitOfWork, UnitOfWork>();
    }

    private static void RegisterFacades(IServiceCollection services)
    {
        services.AddScoped<IAuthFacade, AuthFacade>();
        services.AddScoped<IAuthorFacade, AuthorFacade>();
        services.AddScoped<ITitleFacade, TitleFacade>();
        services.AddScoped<IPhysicalCopyFacade, PhysicalCopyFacade>();
        services.AddScoped<IBorrowFacade, BorrowFacade>();
        services.AddScoped<IReservationFacade, ReservationFacade>();
        services.AddScoped<IFineFacade, FineFacade>();
        services.AddScoped<IUserFacade, UserFacade>();
        services.AddScoped<IFileFacade, FileFacade>();
        services.AddScoped<IReportFacade, ReportFacade>();
    }
}
