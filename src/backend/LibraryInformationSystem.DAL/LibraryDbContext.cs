using LibraryInformationSystem.DAL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace LibraryInformationSystem.DAL;

public class LibraryDbContext : IdentityDbContext<UserEntity,RoleEntity,Guid>
{
    public DbSet<AuthorEntity> Authors => Set<AuthorEntity>();
    public DbSet<TitleEntity> Titles => Set<TitleEntity>();
    public DbSet<BookEntity> Books => Set<BookEntity>();
    public DbSet<MagazineEntity> Magazines => Set<MagazineEntity>();
    public DbSet<PhysicalCopyEntity> PhysicalCopies => Set<PhysicalCopyEntity>();
    public DbSet<ReservationEntity> Reservations => Set<ReservationEntity>();
    public DbSet<BorrowEntity> Borrows => Set<BorrowEntity>();
    public DbSet<FineEntity> Fines => Set<FineEntity>();
    public DbSet<FileEntity> Files => Set<FileEntity>();

    public LibraryDbContext(DbContextOptions<LibraryDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // TPH inheritance for Title -> Book, Magazine
        modelBuilder.Entity<TitleEntity>()
            .HasDiscriminator<string>("TitleType")
            .HasValue<TitleEntity>("Title")
            .HasValue<BookEntity>("Book")
            .HasValue<MagazineEntity>("Magazine");

        // Author <-> Title (many-to-many)
        modelBuilder.Entity<AuthorEntity>()
            .HasMany(a => a.Titles)
            .WithMany(t => t.Authors);

        // Title -> PhysicalCopy (one-to-many)
        modelBuilder.Entity<PhysicalCopyEntity>()
            .HasOne(pc => pc.Title)
            .WithMany(t => t.PhysicalCopies)
            .HasForeignKey(pc => pc.TitleId)
            .OnDelete(DeleteBehavior.Cascade);

        // Title -> Reservation (one-to-many)
        modelBuilder.Entity<ReservationEntity>()
            .HasOne(r => r.Title)
            .WithMany(t => t.Reservations)
            .HasForeignKey(r => r.TitleId)
            .OnDelete(DeleteBehavior.Cascade);

        // User -> Reservation (one-to-many)
        modelBuilder.Entity<ReservationEntity>()
            .HasOne(r => r.User)
            .WithMany(u => u.Reservations)
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        
        // CoverImage -> TitleEntity (one-to-many)
        modelBuilder.Entity<TitleEntity>()
            .HasOne(t=>t.CoverImage)
            .WithMany()
            .HasForeignKey(t=>t.CoverImageId)
            .OnDelete(DeleteBehavior.SetNull);

        // PhysicalCopy -> Borrow (one-to-many)
        modelBuilder.Entity<BorrowEntity>()
            .HasOne(b => b.PhysicalCopy)
            .WithMany(pc => pc.Borrows)
            .HasForeignKey(b => b.PhysicalCopyId)
            .OnDelete(DeleteBehavior.Cascade);

        // User -> Borrow (one-to-many)
        modelBuilder.Entity<BorrowEntity>()
            .HasOne(b => b.User)
            .WithMany(u => u.Borrows)
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Employee -> Borrow (issued by)
        modelBuilder.Entity<BorrowEntity>()
            .HasOne(b => b.IssuedByEmployee)
            .WithMany(e => e.IssuedBorrows)
            .HasForeignKey(b => b.IssuedByEmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        // Employee -> Borrow (received by, optional)
        modelBuilder.Entity<BorrowEntity>()
            .HasOne(b => b.ReceivedByEmployee)
            .WithMany(e => e.ReceivedBorrows)
            .HasForeignKey(b => b.ReceivedByEmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        // User -> Fine (one-to-many)
        modelBuilder.Entity<FineEntity>()
            .HasOne(f => f.User)
            .WithMany(u => u.Fines)
            .HasForeignKey(f => f.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Borrow -> Fine (one-to-many)
        modelBuilder.Entity<FineEntity>()
            .HasOne(f => f.Borrow)
            .WithMany(b => b.Fines)
            .HasForeignKey(f => f.BorrowId)
            .OnDelete(DeleteBehavior.Cascade);
    }
    
    protected override void ConfigureConventions(ModelConfigurationBuilder builder)
    {
        builder
            .Properties<DateTime>()
            .HaveConversion<UtcDateTimeConverter>();
    }
    
    class UtcDateTimeConverter : ValueConverter<DateTime, DateTime>
    {
        public UtcDateTimeConverter()
            : base(
                v => v.ToUniversalTime(),
                v => DateTime.SpecifyKind(v, DateTimeKind.Utc))
        {
        }
    }
}
