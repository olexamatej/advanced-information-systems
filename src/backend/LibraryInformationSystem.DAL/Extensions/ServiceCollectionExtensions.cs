using LibraryInformationSystem.DAL.Installers;
using LibraryInformationSystem.DAL.Options;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace LibraryInformationSystem.DAL.Extensions;

public static class ServiceCollectionExtensions
{
    public static void AddInstaller<TInstaller>(this IServiceCollection serviceCollection, DALOptions dalOptions, Action<IdentityBuilder>? identityBuilder = null)
        where TInstaller : DALInstaller, new()
    {
        var installer = new TInstaller();
        installer.Install(serviceCollection, dalOptions,identityBuilder);
    }
}