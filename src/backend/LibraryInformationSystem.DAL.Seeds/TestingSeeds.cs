using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.Seeders;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.DAL.Seeds;

/// <summary>
/// Deterministic seed data with fixed GUIDs so tests can reference known entities.
/// </summary>
public class TestingSeeds : IDataSeeder
{
    // ── Roles ──────────────────────────────────────────────────────────────────
    public static readonly Guid RoleCustomerId = Guid.Parse("10000000-0000-0000-0000-000000000001");
    public static readonly Guid RoleEmployeeId = Guid.Parse("10000000-0000-0000-0000-000000000002");
    public static readonly Guid RoleAdminId    = Guid.Parse("10000000-0000-0000-0000-000000000003");

    // ── Users ──────────────────────────────────────────────────────────────────
    public static readonly Guid UserCustomerId = Guid.Parse("20000000-0000-0000-0000-000000000001");
    public static readonly Guid UserEmployeeId = Guid.Parse("20000000-0000-0000-0000-000000000002");
    public static readonly Guid UserAdminId    = Guid.Parse("20000000-0000-0000-0000-000000000003");
    public static string DefaultPassword { get; } = Convert.ToHexString(System.Security.Cryptography.RandomNumberGenerator.GetBytes(24)) + "a!";

    // ── Authors ────────────────────────────────────────────────────────────────
    public static readonly Guid AuthorOrwellId  = Guid.Parse("30000000-0000-0000-0000-000000000001");
    public static readonly Guid AuthorTolkienId = Guid.Parse("30000000-0000-0000-0000-000000000002");
    public static readonly Guid AuthorMartinId  = Guid.Parse("30000000-0000-0000-0000-000000000003");

    // ── Files (cover images) ──────────────────────────────────────────────────
    public static readonly Guid CoverFile1Id = Guid.Parse("40000000-0000-0000-0000-000000000001");
    public static readonly Guid CoverFile2Id = Guid.Parse("40000000-0000-0000-0000-000000000002");
    public static readonly Guid CoverFile3Id = Guid.Parse("40000000-0000-0000-0000-000000000003");

    // ── Titles ─────────────────────────────────────────────────────────────────
    public static readonly Guid BookNineteenEightyFourId = Guid.Parse("50000000-0000-0000-0000-000000000001");
    public static readonly Guid BookFellowshipId         = Guid.Parse("50000000-0000-0000-0000-000000000002");
    public static readonly Guid MagazineNatGeoId         = Guid.Parse("50000000-0000-0000-0000-000000000003");

    // ── Physical Copies ────────────────────────────────────────────────────────
    public static readonly Guid Copy1984_1Id  = Guid.Parse("60000000-0000-0000-0000-000000000001");
    public static readonly Guid Copy1984_2Id  = Guid.Parse("60000000-0000-0000-0000-000000000002");
    public static readonly Guid CopyLotrId    = Guid.Parse("60000000-0000-0000-0000-000000000003");
    public static readonly Guid CopyNatGeoId  = Guid.Parse("60000000-0000-0000-0000-000000000004");

    // ── Borrows ────────────────────────────────────────────────────────────────
    public static readonly Guid BorrowActiveId   = Guid.Parse("70000000-0000-0000-0000-000000000001");
    public static readonly Guid BorrowReturnedId = Guid.Parse("70000000-0000-0000-0000-000000000002");

    // ── Reservations ───────────────────────────────────────────────────────────
    public static readonly Guid ReservationActiveId = Guid.Parse("80000000-0000-0000-0000-000000000001");

    // ── Fines ──────────────────────────────────────────────────────────────────
    public static readonly Guid FineUnpaidId = Guid.Parse("90000000-0000-0000-0000-000000000001");
    public static readonly Guid FinePaidId   = Guid.Parse("90000000-0000-0000-0000-000000000002");

    // ──────────────────────────────────────────────────────────────────────────

    public async Task SeedAsync(LibraryDbContext context)
    {
        if (await context.Titles.AnyAsync())
        {
            return;
        }

        var hasher = new PasswordHasher<UserEntity>();

        // Roles
        await context.Roles.AddRangeAsync(
            new RoleEntity { Id = RoleCustomerId, Name = "Customer", NormalizedName = "CUSTOMER" },
            new RoleEntity { Id = RoleEmployeeId, Name = "Employee", NormalizedName = "EMPLOYEE" },
            new RoleEntity { Id = RoleAdminId,    Name = "Admin",    NormalizedName = "ADMIN" }
        );

        // Users
        var customer = MakeUser(UserCustomerId, "Alice", "Smith",  "alice@library.test");
        var employee = MakeUser(UserEmployeeId, "Bob",   "Jones",  "bob@library.test");
        var admin    = MakeUser(UserAdminId,    "Carol", "Admin",  "carol@library.test");

        customer.PasswordHash = hasher.HashPassword(customer, DefaultPassword);
        employee.PasswordHash = hasher.HashPassword(employee, DefaultPassword);
        admin.PasswordHash    = hasher.HashPassword(admin,    DefaultPassword);

        await context.Users.AddRangeAsync(customer, employee, admin);

        // User → Role assignments
        await context.Set<IdentityUserRole<Guid>>().AddRangeAsync(
            new IdentityUserRole<Guid> { UserId = UserCustomerId, RoleId = RoleCustomerId },
            new IdentityUserRole<Guid> { UserId = UserEmployeeId, RoleId = RoleEmployeeId },
            new IdentityUserRole<Guid> { UserId = UserAdminId,    RoleId = RoleAdminId }
        );

        // Cover image placeholders
        await context.Set<FileEntity>().AddRangeAsync(
            new FileEntity { Id = CoverFile1Id, Key = "covers/1984.jpg",       Url = "/covers/1984.jpg",       FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile2Id, Key = "covers/fellowship.jpg", Url = "/covers/fellowship.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile3Id, Key = "covers/natgeo.jpg",     Url = "/covers/natgeo.jpg",     FileType = "image/jpeg", UploadDate = DateTime.UtcNow }
        );

        // Authors
        var orwell  = new AuthorEntity { Id = AuthorOrwellId,  Name = "George",   Surname = "Orwell" };
        var tolkien = new AuthorEntity { Id = AuthorTolkienId, Name = "J.R.R.",   Surname = "Tolkien" };
        var natgeo  = new AuthorEntity { Id = AuthorMartinId,  Name = "National", Surname = "Geographic" };
        await context.Authors.AddRangeAsync(orwell, tolkien, natgeo);

        // Titles
        var book1984 = new BookEntity
        {
            Id = BookNineteenEightyFourId,
            TitleName = "Nineteen Eighty-Four",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1949, 6, 8,0,0,0,DateTimeKind.Utc),
            Pages = 328,
            Description = "A dystopian novel set in a totalitarian society.",
            CoverImageId = CoverFile1Id,
            Isbn = "978-0-45-228423-4",
            Authors = [orwell],
        };

        var bookLotr = new BookEntity
        {
            Id = BookFellowshipId,
            TitleName = "The Fellowship of the Ring",
            Genre = Genre.Fantasy,
            PublicationDate = new DateTime(1954, 7, 29,0,0,0,DateTimeKind.Utc),
            Pages = 423,
            Description = "The first volume of The Lord of the Rings.",
            CoverImageId = CoverFile2Id,
            Isbn = "978-0-26-110235-1",
            Authors = [tolkien],
        };

        var magNatGeo = new MagazineEntity
        {
            Id = MagazineNatGeoId,
            TitleName = "National Geographic – Space Edition",
            Genre = Genre.Science,
            PublicationDate = new DateTime(2024, 1, 1,0,0,0,DateTimeKind.Utc),
            Pages = 120,
            Description = "Exploring the cosmos.",
            CoverImageId = CoverFile3Id,
            Issn = "0027-9358",
            Authors = [natgeo],
        };

        await context.Titles.AddRangeAsync(book1984, bookLotr, magNatGeo);

        // Physical copies
        await context.PhysicalCopies.AddRangeAsync(
            new PhysicalCopyEntity { Id = Copy1984_1Id, EvidenceIdentifier = Guid.NewGuid(), TitleId = BookNineteenEightyFourId, PurchaseDate = new DateTime(2020, 1, 1,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Borrowed },
            new PhysicalCopyEntity { Id = Copy1984_2Id, EvidenceIdentifier = Guid.NewGuid(), TitleId = BookNineteenEightyFourId, PurchaseDate = new DateTime(2021, 3, 1,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Available },
            new PhysicalCopyEntity { Id = CopyLotrId,   EvidenceIdentifier = Guid.NewGuid(), TitleId = BookFellowshipId,         PurchaseDate = new DateTime(2019, 6, 1,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Available },
            new PhysicalCopyEntity { Id = CopyNatGeoId, EvidenceIdentifier = Guid.NewGuid(), TitleId = MagazineNatGeoId,         PurchaseDate = new DateTime(2024, 1, 5,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Available }
        );

        // Borrows
        await context.Borrows.AddRangeAsync(
            new BorrowEntity
            {
                Id = BorrowActiveId,
                UserId = UserCustomerId,
                PhysicalCopyId = Copy1984_1Id,
                IssuedByEmployeeId = UserEmployeeId,
                BorrowTimeStamp = DateTime.UtcNow.AddDays(-10),
                DueDate = DateTime.UtcNow.AddDays(4),
                BorrowState = BorrowState.Active,
                ReturnState = ReturnState.NotReturned,
            },
            new BorrowEntity
            {
                Id = BorrowReturnedId,
                UserId = UserCustomerId,
                PhysicalCopyId = CopyLotrId,
                IssuedByEmployeeId = UserEmployeeId,
                ReceivedByEmployeeId = UserEmployeeId,
                BorrowTimeStamp = DateTime.UtcNow.AddDays(-30),
                DueDate = DateTime.UtcNow.AddDays(-16),
                BorrowState = BorrowState.Returned,
                ReturnState = ReturnState.ReturnedLate,
            }
        );

        // Reservations
        await context.Reservations.AddAsync(new ReservationEntity
        {
            Id = ReservationActiveId,
            UserId = UserCustomerId,
            TitleId = BookFellowshipId,
            ReservationTimeStamp = DateTime.UtcNow.AddDays(-2),
            State = ReservationState.Active,
        });

        // Fines 
        await context.Fines.AddRangeAsync(
            new FineEntity
            {
                Id = FineUnpaidId,
                BorrowId = BorrowReturnedId,
                UserId = UserCustomerId,
                Amount = 14.00,
                FineType = FineType.LateFee,
                Description = "Returned 14 days late.",
                Paid = false,
            },
            new FineEntity
            {
                Id = FinePaidId,
                BorrowId = BorrowReturnedId,
                UserId = UserCustomerId,
                Amount = 5.00,
                FineType = FineType.DamageFee,
                Description = "Minor cover damage.",
                Paid = true,
                PayDate = DateTime.UtcNow.AddDays(-1),
            }
        );

        await context.SaveChangesAsync();
    }

    private static UserEntity MakeUser(Guid id, string name, string surname, string email) => new()
    {
        Id = id,
        Name = name,
        Surname = surname,
        UserName = email,
        NormalizedUserName = email.ToUpperInvariant(),
        Email = email,
        NormalizedEmail = email.ToUpperInvariant(),
        EmailConfirmed = true,
        SecurityStamp = Guid.NewGuid().ToString(),
        ConcurrencyStamp = Guid.NewGuid().ToString(),
    };
}
