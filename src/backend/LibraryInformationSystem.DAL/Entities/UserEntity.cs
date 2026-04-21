using System.ComponentModel.DataAnnotations;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;
using Microsoft.AspNetCore.Identity;

namespace LibraryInformationSystem.DAL.Entities;

public class UserEntity : IdentityUser<Guid>
{
    [MaxLength(50)]
    public required string Name { get; set; }
    [MaxLength(50)]
    public required string Surname { get; set; }
    public bool UserBanned { get; set; }

    public ICollection<ReservationEntity> Reservations { get;} = [];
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