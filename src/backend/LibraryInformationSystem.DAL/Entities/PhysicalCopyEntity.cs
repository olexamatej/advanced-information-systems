using LibraryInformationSystem.DAL.Entities.Enums;
using LibraryInformationSystem.DAL.Entities.Interfaces;

namespace LibraryInformationSystem.DAL.Entities;

public class PhysicalCopyEntity : IEntity
{
    public Guid Id { get; set; }
    public Guid EvidenceIdentifier { get; set; }
    public DateTime PurchaseDate { get; set; }
    public PhysicalCopyState State { get; set; }

    public Guid TitleId { get; set; }
    public TitleEntity? Title { get; set; }

    public ICollection<BorrowEntity> Borrows { get; set; } = [];
}
