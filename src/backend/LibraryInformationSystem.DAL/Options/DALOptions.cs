namespace LibraryInformationSystem.DAL.Options;

public class DALOptions
{
    public required string ConnectionString { get; init; }
    public bool TestEnvironment { get; init; } = false;
    public bool RecreateDatabase { get; init; } = false;
    public bool SeedData { get; set; } = false;
}