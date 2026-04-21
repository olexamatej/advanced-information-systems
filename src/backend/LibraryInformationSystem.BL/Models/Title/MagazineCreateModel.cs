using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Title;

public record MagazineCreateModel
{
    public required string TitleName { get; set; }
    public Genre Genre { get; set; }
    public DateTime PublicationDate { get; set; }
    public int Pages { get; set; }
    public string? Description { get; set; }
    public Guid? CoverImageId { get; set; }
    public required string Issn { get; set; }
    public ICollection<Guid> AuthorIds { get; set; } = [];
}
