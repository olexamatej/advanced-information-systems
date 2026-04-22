using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.Migrators;
using LibraryInformationSystem.DAL.Options;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace LibraryInformationSystem.DAL.Installers;

public class DALInstaller
{
    public void Install(IServiceCollection serviceCollection, DALOptions dalOptions, Action<IdentityBuilder>? identityBuilder = null)
    {
        var builder = serviceCollection.AddIdentityCore<UserEntity>(o =>
            {
                o.SignIn.RequireConfirmedAccount = false;
                o.Lockout.AllowedForNewUsers = true;
                o.Lockout.MaxFailedAccessAttempts = 5;
                o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
            })
            .AddEntityFrameworkStores<LibraryDbContext>()
            .AddRoles<RoleEntity>()
            .AddDefaultTokenProviders()
            .AddSignInManager<SignInManager<UserEntity>>();
        
        serviceCollection.AddDbContext<LibraryDbContext>(dalOptions.DbContextOptionsBuilder);
        serviceCollection.AddScoped<IDbMigrator, DbMigrator>();
        
        serviceCollection.AddScoped<IUserStore<UserEntity>>(provider =>
        {
            var context = provider.GetRequiredService<LibraryDbContext>();
            var store = new UserStore<UserEntity, RoleEntity, LibraryDbContext, Guid>(context);
            store.AutoSaveChanges = false;
            return store;
        });
        
        serviceCollection.AddScoped<IRoleStore<RoleEntity>>(provider =>
        {
            var context = provider.GetRequiredService<LibraryDbContext>();
            var store = new RoleStore<RoleEntity, LibraryDbContext, Guid>(context);
            store.AutoSaveChanges = false;
            return store;
        });
        
        if (identityBuilder != null)
        {
            identityBuilder(builder);
        }
    }
}