using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;

namespace LibraryInformationSystem.DAL.Entities;

public class BorrowEntity : IEntity
{
    public Guid Id { get; set; }
    public DateTime BorrowTimeStamp { get; set; }
    public BorrowState BorrowState { get; set; }
    public ReturnState ReturnState { get; set; }
    public DateTime DueDate { get; set; }

    public Guid PhysicalCopyId { get; set; }
    public PhysicalCopyEntity? PhysicalCopy { get; set; }

    public Guid UserId { get; set; }
    public UserEntity? User { get; set; }

    public Guid IssuedByEmployeeId { get; set; }
    public UserEntity? IssuedByEmployee { get; set; }

    public Guid? ReceivedByEmployeeId { get; set; }
    public UserEntity? ReceivedByEmployee { get; set; }

    public ICollection<FineEntity> Fines { get; set; } = [];
}

public class BorrowEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<BorrowEntity, BorrowEntity>().MaxDepth(3);
    }
}