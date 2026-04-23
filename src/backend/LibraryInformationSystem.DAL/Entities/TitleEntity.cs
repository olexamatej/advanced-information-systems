using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using Mapster;

namespace LibraryInformationSystem.DAL.Entities;

public class TitleEntity : IEntity
{
    public Guid Id { get; set; }
    public required string TitleName { get; set; }
    public DateTime PublicationDate { get; set; }
    public int Pages { get; set; }
    public Genre Genre { get; set; }
    public string? Description { get; set; }
    
    public Guid? CoverImageId { get; set; }
    public FileEntity? CoverImage { get; set; }

    public ICollection<AuthorEntity> Authors { get; set; } = [];
    public ICollection<PhysicalCopyEntity> PhysicalCopies { get; set; } = [];
    public ICollection<ReservationEntity> Reservations { get; set; } = [];
}

public class TitleEntityMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<TitleEntity, TitleEntity>().MaxDepth(1);
    }
}