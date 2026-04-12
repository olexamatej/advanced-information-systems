using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.DAL.Options;

public class DALOptions
{
    public required string ConnectionString { get; init; }
    public required Action<DbContextOptionsBuilder> DbContextOptionsBuilder { get; init; }
    public bool RecreateDatabase { get; init; } = false;
    public bool SeedData { get; init; } = false;
}