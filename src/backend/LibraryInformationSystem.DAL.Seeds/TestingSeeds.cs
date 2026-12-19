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
    private readonly string _password;

    public TestingSeeds() : this(DefaultPassword) { }

    public TestingSeeds(string password)
    {
        _password = password;
    }


    // ── Authors ────────────────────────────────────────────────────────────────
    public static readonly Guid AuthorOrwellId  = Guid.Parse("30000000-0000-0000-0000-000000000001");
    public static readonly Guid AuthorTolkienId = Guid.Parse("30000000-0000-0000-0000-000000000002");
    public static readonly Guid AuthorMartinId  = Guid.Parse("30000000-0000-0000-0000-000000000003");
    public static readonly Guid AuthorLeeId       = Guid.Parse("30000000-0000-0000-0000-000000000004");
    public static readonly Guid AuthorFitzgeraldId = Guid.Parse("30000000-0000-0000-0000-000000000005");
    public static readonly Guid AuthorAustenId     = Guid.Parse("30000000-0000-0000-0000-000000000006");
    public static readonly Guid AuthorSalingerId   = Guid.Parse("30000000-0000-0000-0000-000000000007");
    public static readonly Guid AuthorHuxleyId     = Guid.Parse("30000000-0000-0000-0000-000000000008");
    public static readonly Guid AuthorBradburyId   = Guid.Parse("30000000-0000-0000-0000-000000000009");
    public static readonly Guid AuthorAtwoodId     = Guid.Parse("30000000-0000-0000-0000-000000000010");
    public static readonly Guid AuthorMelvilleId   = Guid.Parse("30000000-0000-0000-0000-000000000011");
    public static readonly Guid AuthorCoelhoId     = Guid.Parse("30000000-0000-0000-0000-000000000012");

    // ── Files (cover images) ──────────────────────────────────────────────────
    public static readonly Guid CoverFile1Id = Guid.Parse("40000000-0000-0000-0000-000000000001");
    public static readonly Guid CoverFile2Id = Guid.Parse("40000000-0000-0000-0000-000000000002");
    public static readonly Guid CoverFile3Id = Guid.Parse("40000000-0000-0000-0000-000000000003");
    public static readonly Guid CoverFile4Id  = Guid.Parse("40000000-0000-0000-0000-000000000004");
    public static readonly Guid CoverFile5Id  = Guid.Parse("40000000-0000-0000-0000-000000000005");
    public static readonly Guid CoverFile6Id  = Guid.Parse("40000000-0000-0000-0000-000000000006");
    public static readonly Guid CoverFile7Id  = Guid.Parse("40000000-0000-0000-0000-000000000007");
    public static readonly Guid CoverFile8Id  = Guid.Parse("40000000-0000-0000-0000-000000000008");
    public static readonly Guid CoverFile9Id  = Guid.Parse("40000000-0000-0000-0000-000000000009");
    public static readonly Guid CoverFile10Id = Guid.Parse("40000000-0000-0000-0000-000000000010");
    public static readonly Guid CoverFile11Id = Guid.Parse("40000000-0000-0000-0000-000000000011");
    public static readonly Guid CoverFile12Id = Guid.Parse("40000000-0000-0000-0000-000000000012");
    public static readonly Guid CoverFile13Id = Guid.Parse("40000000-0000-0000-0000-000000000013");

    // ── Titles ─────────────────────────────────────────────────────────────────
    public static readonly Guid BookNineteenEightyFourId = Guid.Parse("50000000-0000-0000-0000-000000000001");
    public static readonly Guid BookFellowshipId         = Guid.Parse("50000000-0000-0000-0000-000000000002");
    public static readonly Guid MagazineNatGeoId         = Guid.Parse("50000000-0000-0000-0000-000000000003");
    public static readonly Guid BookMockingbirdId         = Guid.Parse("50000000-0000-0000-0000-000000000004");
    public static readonly Guid BookGreatGatsbyId         = Guid.Parse("50000000-0000-0000-0000-000000000005");
    public static readonly Guid BookPridePrejudiceId      = Guid.Parse("50000000-0000-0000-0000-000000000006");
    public static readonly Guid BookCatcherId             = Guid.Parse("50000000-0000-0000-0000-000000000007");
    public static readonly Guid BookHobbitId              = Guid.Parse("50000000-0000-0000-0000-000000000008");
    public static readonly Guid BookBraveNewWorldId       = Guid.Parse("50000000-0000-0000-0000-000000000009");
    public static readonly Guid BookFahrenheit451Id       = Guid.Parse("50000000-0000-0000-0000-000000000010");
    public static readonly Guid BookHandmaidTaleId        = Guid.Parse("50000000-0000-0000-0000-000000000011");
    public static readonly Guid BookMobyDickId            = Guid.Parse("50000000-0000-0000-0000-000000000012");
    public static readonly Guid BookAlchemistId           = Guid.Parse("50000000-0000-0000-0000-000000000013");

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

        customer.PasswordHash = hasher.HashPassword(customer, _password);
        employee.PasswordHash = hasher.HashPassword(employee, _password);
        admin.PasswordHash    = hasher.HashPassword(admin,    DefaultPassword);

        await context.Users.AddRangeAsync(customer, employee, admin);

        // User → Role assignments
        await context.Set<IdentityUserRole<Guid>>().AddRangeAsync(
            new IdentityUserRole<Guid> { UserId = UserCustomerId, RoleId = RoleCustomerId },
            new IdentityUserRole<Guid> { UserId = UserEmployeeId, RoleId = RoleEmployeeId },
            new IdentityUserRole<Guid> { UserId = UserAdminId,    RoleId = RoleAdminId }
        );

        // Cover images
        await context.Set<FileEntity>().AddRangeAsync(
            new FileEntity { Id = CoverFile1Id, Key = "covers/1984.jpg",       Url = "https://www.thebookdesigner.com/wp-content/uploads/2023/12/1984-book-cover-Arcturus-Essential-.jpg",       FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile2Id, Key = "covers/fellowship.jpg", Url = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROXcRkMBWPAQHM1il6uE4VDvXCmvnef2op1w&s", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile3Id, Key = "covers/natgeo.jpg",     Url = "https://miro.medium.com/v2/resize:fit:1400/1*afmyCBOvWn79lvd24nXUgg.jpeg",     FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile4Id,  Key = "covers/to-kill-a-mockingbird.jpg", Url = "https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile5Id,  Key = "covers/the-great-gatsby.jpg",      Url = "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile6Id,  Key = "covers/pride-and-prejudice.jpg",  Url = "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile7Id,  Key = "covers/the-catcher-in-the-rye.jpg", Url = "https://covers.openlibrary.org/b/isbn/9780316769488-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile8Id,  Key = "covers/the-hobbit.jpg",            Url = "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile9Id,  Key = "covers/brave-new-world.jpg",       Url = "https://covers.openlibrary.org/b/isbn/9780060850524-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile10Id, Key = "covers/fahrenheit-451.jpg",        Url = "https://covers.openlibrary.org/b/isbn/9781451673319-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile11Id, Key = "covers/the-handmaids-tale.jpg",    Url = "https://covers.openlibrary.org/b/isbn/9780385490818-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile12Id, Key = "covers/moby-dick.jpg",             Url = "https://m.media-amazon.com/images/I/91xNmlf86yL._AC_UF1000,1000_QL80_.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow },
            new FileEntity { Id = CoverFile13Id, Key = "covers/the-alchemist.jpg",         Url = "https://covers.openlibrary.org/b/isbn/9780061122415-L.jpg", FileType = "image/jpeg", UploadDate = DateTime.UtcNow }
        );

        // Authors
        var orwell      = new AuthorEntity { Id = AuthorOrwellId,  Name = "George",   Surname = "Orwell" };
        var tolkien     = new AuthorEntity { Id = AuthorTolkienId, Name = "J.R.R.",   Surname = "Tolkien" };
        var natgeo      = new AuthorEntity { Id = AuthorMartinId,  Name = "National", Surname = "Geographic" };
        var lee         = new AuthorEntity { Id = AuthorLeeId,       Name = "Harper",   Surname = "Lee" };
        var fitzgerald  = new AuthorEntity { Id = AuthorFitzgeraldId, Name = "F. Scott", Surname = "Fitzgerald" };
        var austen      = new AuthorEntity { Id = AuthorAustenId,     Name = "Jane",     Surname = "Austen" };
        var salinger    = new AuthorEntity { Id = AuthorSalingerId,   Name = "J.D.",     Surname = "Salinger" };
        var huxley      = new AuthorEntity { Id = AuthorHuxleyId,     Name = "Aldous",   Surname = "Huxley" };
        var bradbury    = new AuthorEntity { Id = AuthorBradburyId,   Name = "Ray",      Surname = "Bradbury" };
        var atwood      = new AuthorEntity { Id = AuthorAtwoodId,     Name = "Margaret", Surname = "Atwood" };
        var melville    = new AuthorEntity { Id = AuthorMelvilleId,   Name = "Herman",   Surname = "Melville" };
        var coelho      = new AuthorEntity { Id = AuthorCoelhoId,     Name = "Paulo",    Surname = "Coelho" };
        await context.Authors.AddRangeAsync(
            orwell,
            tolkien,
            natgeo,
            lee,
            fitzgerald,
            austen,
            salinger,
            huxley,
            bradbury,
            atwood,
            melville,
            coelho
        );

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

        var bookMockingbird = new BookEntity
        {
            Id = BookMockingbirdId,
            TitleName = "To Kill a Mockingbird",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1960, 7, 11, 0, 0, 0, DateTimeKind.Utc),
            Pages = 336,
            Description = "A novel about racial injustice and moral growth in the American South.",
            CoverImageId = CoverFile4Id,
            Isbn = "978-0-06-112008-4",
            Authors = [lee],
        };

        var bookGreatGatsby = new BookEntity
        {
            Id = BookGreatGatsbyId,
            TitleName = "The Great Gatsby",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1925, 4, 10, 0, 0, 0, DateTimeKind.Utc),
            Pages = 180,
            Description = "A portrait of the Jazz Age and the American dream.",
            CoverImageId = CoverFile5Id,
            Isbn = "978-0-7432-7356-5",
            Authors = [fitzgerald],
        };

        var bookPridePrejudice = new BookEntity
        {
            Id = BookPridePrejudiceId,
            TitleName = "Pride and Prejudice",
            Genre = Genre.Romance,
            PublicationDate = new DateTime(1813, 1, 28, 0, 0, 0, DateTimeKind.Utc),
            Pages = 279,
            Description = "A classic romance exploring manners, upbringing, and character.",
            CoverImageId = CoverFile6Id,
            Isbn = "978-0-14-143951-8",
            Authors = [austen],
        };

        var bookCatcher = new BookEntity
        {
            Id = BookCatcherId,
            TitleName = "The Catcher in the Rye",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1951, 7, 16, 0, 0, 0, DateTimeKind.Utc),
            Pages = 277,
            Description = "A coming-of-age story told through the voice of Holden Caulfield.",
            CoverImageId = CoverFile7Id,
            Isbn = "978-0-316-76948-8",
            Authors = [salinger],
        };

        var bookHobbit = new BookEntity
        {
            Id = BookHobbitId,
            TitleName = "The Hobbit",
            Genre = Genre.Fantasy,
            PublicationDate = new DateTime(1937, 9, 21, 0, 0, 0, DateTimeKind.Utc),
            Pages = 310,
            Description = "Bilbo Baggins embarks on an unexpected journey with a band of dwarves.",
            CoverImageId = CoverFile8Id,
            Isbn = "978-0-547-92822-7",
            Authors = [tolkien],
        };

        var bookBraveNewWorld = new BookEntity
        {
            Id = BookBraveNewWorldId,
            TitleName = "Brave New World",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1932, 8, 31, 0, 0, 0, DateTimeKind.Utc),
            Pages = 311,
            Description = "A dystopian vision of a future shaped by genetic engineering and control.",
            CoverImageId = CoverFile9Id,
            Isbn = "978-0-06-085052-4",
            Authors = [huxley],
        };

        var bookFahrenheit451 = new BookEntity
        {
            Id = BookFahrenheit451Id,
            TitleName = "Fahrenheit 451",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1953, 10, 19, 0, 0, 0, DateTimeKind.Utc),
            Pages = 249,
            Description = "In a future where books are banned, a fireman questions his role.",
            CoverImageId = CoverFile10Id,
            Isbn = "978-1-4516-7331-9",
            Authors = [bradbury],
        };

        var bookHandmaidTale = new BookEntity
        {
            Id = BookHandmaidTaleId,
            TitleName = "The Handmaid's Tale",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1985, 8, 17, 0, 0, 0, DateTimeKind.Utc),
            Pages = 311,
            Description = "A dystopian tale of survival and resistance in the Republic of Gilead.",
            CoverImageId = CoverFile11Id,
            Isbn = "978-0-385-49081-8",
            Authors = [atwood],
        };

        var bookMobyDick = new BookEntity
        {
            Id = BookMobyDickId,
            TitleName = "Moby-Dick",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1851, 10, 18, 0, 0, 0, DateTimeKind.Utc),
            Pages = 720,
            Description = "Captain Ahab's obsessive quest for the white whale.",
            CoverImageId = CoverFile12Id,
            Isbn = "978-1-5032-8078-6",
            Authors = [melville],
        };

        var bookAlchemist = new BookEntity
        {
            Id = BookAlchemistId,
            TitleName = "The Alchemist",
            Genre = Genre.Fiction,
            PublicationDate = new DateTime(1988, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            Pages = 208,
            Description = "A shepherd travels in search of treasure and a personal legend.",
            CoverImageId = CoverFile13Id,
            Isbn = "978-0-06-112241-5",
            Authors = [coelho],
        };

        await context.Titles.AddRangeAsync(
            book1984,
            bookLotr,
            magNatGeo,
            bookMockingbird,
            bookGreatGatsby,
            bookPridePrejudice,
            bookCatcher,
            bookHobbit,
            bookBraveNewWorld,
            bookFahrenheit451,
            bookHandmaidTale,
            bookMobyDick,
            bookAlchemist
        );

        // Physical copies
        var physicalCopies = new List<PhysicalCopyEntity>
        {
            new PhysicalCopyEntity { Id = Copy1984_1Id, EvidenceIdentifier = Guid.NewGuid(), TitleId = BookNineteenEightyFourId, PurchaseDate = new DateTime(2020, 1, 1,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Borrowed },
            new PhysicalCopyEntity { Id = Copy1984_2Id, EvidenceIdentifier = Guid.NewGuid(), TitleId = BookNineteenEightyFourId, PurchaseDate = new DateTime(2021, 3, 1,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Available },
            new PhysicalCopyEntity { Id = CopyLotrId,   EvidenceIdentifier = Guid.NewGuid(), TitleId = BookFellowshipId,         PurchaseDate = new DateTime(2019, 6, 1,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Available },
            new PhysicalCopyEntity { Id = CopyNatGeoId, EvidenceIdentifier = Guid.NewGuid(), TitleId = MagazineNatGeoId,         PurchaseDate = new DateTime(2024, 1, 5,0,0,0,DateTimeKind.Utc), State = PhysicalCopyState.Available }
        };

        var copySequence = 5;
        void AddCopies(Guid titleId, int count, DateTime purchaseDate)
        {
            for (var i = 0; i < count; i++)
            {
                physicalCopies.Add(new PhysicalCopyEntity
                {
                    Id = MakeCopyId(copySequence++),
                    EvidenceIdentifier = Guid.NewGuid(),
                    TitleId = titleId,
                    PurchaseDate = purchaseDate.AddMonths(i),
                    State = PhysicalCopyState.Available,
                });
            }
        }

        AddCopies(BookMockingbirdId, 4, new DateTime(2018, 2, 1, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookGreatGatsbyId, 6, new DateTime(2017, 5, 15, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookPridePrejudiceId, 3, new DateTime(2016, 3, 20, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookCatcherId, 5, new DateTime(2019, 9, 10, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookHobbitId, 7, new DateTime(2015, 6, 5, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookBraveNewWorldId, 2, new DateTime(2020, 11, 1, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookFahrenheit451Id, 8, new DateTime(2021, 4, 12, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookHandmaidTaleId, 4, new DateTime(2022, 8, 1, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookMobyDickId, 9, new DateTime(2014, 1, 1, 0, 0, 0, DateTimeKind.Utc));
        AddCopies(BookAlchemistId, 3, new DateTime(2023, 2, 15, 0, 0, 0, DateTimeKind.Utc));

        await context.PhysicalCopies.AddRangeAsync(physicalCopies);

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

    private static Guid MakeCopyId(int sequence)
        => Guid.Parse($"60000000-0000-0000-0000-{sequence:D12}");
}
