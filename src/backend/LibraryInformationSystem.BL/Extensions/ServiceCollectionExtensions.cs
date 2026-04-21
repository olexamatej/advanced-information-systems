using LibraryInformationSystem.BL.Installers;
using Microsoft.Extensions.DependencyInjection;

namespace LibraryInformationSystem.BL.Extensions

{
    public static class ServiceCollectionExtensions
    {
        public static void AddInstaller<TInstaller>(this IServiceCollection serviceCollection)
            where TInstaller : BLInstaller, new()
        {
            var installer = new TInstaller();
            installer.Install(serviceCollection);
        }
    }
}