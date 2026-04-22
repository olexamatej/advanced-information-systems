using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;

namespace LibraryInformationSystem.DAL.Entities;

public class FineEntity : IEntity
{
    public Guid Id { get; set; }
    public double Amount { get; set; }
    public bool Paid { get; set; }
    public DateTime? PayDate { get; set; }
    public FineType FineType { get; set; }
    public string? Description { get; set; }

    public Guid UserId { get; set; }
    public UserEntity? User { get; set; }

    public Guid BorrowId { get; set; }
    public BorrowEntity? Borrow { get; set; }
}

public class FineEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<FineEntity, FineEntity>();
    }
}