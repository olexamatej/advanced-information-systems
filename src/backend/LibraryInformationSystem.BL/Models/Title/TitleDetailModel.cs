using LibraryInformationSystem.BL.Models.Author;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Title;

public record TitleDetailModel
{
    public Guid Id { get; set; }
    public required string TitleName { get; set; }
    public Genre Genre { get; set; }
    public DateTime PublicationDate { get; set; }
    public int Pages { get; set; }
    public string? Description { get; set; }
    public string? CoverImage { get; set; }

    /// <summary>"Book" or "Magazine"</summary>
    public required string Type { get; set; }

    public string? Isbn { get; set; }
    public string? Issn { get; set; }

    public ICollection<AuthorListModel> Authors { get; set; } = [];

    public int TotalCopies { get; set; }
    public int AvailableCopies { get; set; }
}
