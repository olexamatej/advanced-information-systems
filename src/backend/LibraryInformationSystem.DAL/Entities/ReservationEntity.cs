using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;

namespace LibraryInformationSystem.DAL.Entities;

public class ReservationEntity : IEntity
{
    public Guid Id { get; set; }
    public DateTime ReservationTimeStamp { get; set; }
    public ReservationState State { get; set; }

    public Guid TitleId { get; set; }
    public TitleEntity? Title { get; set; }

    public Guid UserId { get; set; }
    public UserEntity? User { get; set; }
}

public class ReservationEntityMapperProfile  : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<ReservationEntity, ReservationEntity>();
    }
}