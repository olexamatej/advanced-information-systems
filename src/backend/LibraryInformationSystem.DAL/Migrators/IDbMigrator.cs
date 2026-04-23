namespace LibraryInformationSystem.DAL.Migrators;

public interface IDbMigrator
{
    Task Migrate();
}