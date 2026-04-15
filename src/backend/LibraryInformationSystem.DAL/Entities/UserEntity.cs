using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;
using Microsoft.AspNetCore.Identity;

namespace LibraryInformationSystem.DAL.Entities;

public class UserEntity : IdentityUser<Guid>
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required string Surname { get; set; }
    public bool UserBanned { get; set; }

    public ICollection<ReservationEntity> Reservations { get; set; } = [];
    public ICollection<BorrowEntity> Borrows { get; set; } = [];
    public ICollection<FineEntity> Fines { get; set; } = [];
    
    public ICollection<BorrowEntity> IssuedBorrows { get; set; } = [];
    public ICollection<BorrowEntity> ReceivedBorrows { get; set; } = [];
}

public class UserEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<UserEntity, UserEntity>();
    }
}