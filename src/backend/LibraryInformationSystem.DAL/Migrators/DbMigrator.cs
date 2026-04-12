using LibraryInformationSystem.DAL.Options;
using LibraryInformationSystem.DAL.Seeders;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.DAL.Migrators;

internal class DbMigrator(LibraryDbContext dbContext, DALOptions options,IDataSeeder seeder) : IDbMigrator
{
    public async Task Migrate()
    {
        if (options.RecreateDatabase)
        {
            dbContext.Database.EnsureDeleted();
        }
        dbContext.Database.Migrate();
        
        if (options.RecreateDatabase && options.SeedData)
        { 
            await seeder.SeedAsync(dbContext);
        }
    }
}