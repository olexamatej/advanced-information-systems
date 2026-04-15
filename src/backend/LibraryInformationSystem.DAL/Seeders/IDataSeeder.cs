namespace LibraryInformationSystem.DAL.Seeders;

public interface IDataSeeder
{
    Task SeedAsync(LibraryDbContext context);
}