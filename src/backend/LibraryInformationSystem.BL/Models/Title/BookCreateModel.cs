using System.ComponentModel.DataAnnotations;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Title;

public record BookCreateModel
{
    [Required, MaxLength(200)]
    public required string TitleName { get; set; }

    public Genre Genre { get; set; }

    public DateTime PublicationDate { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Pages must be at least 1.")]
    public int Pages { get; set; }

    [MaxLength(2000)]
    public string? Description { get; set; }

    public Guid? CoverImageId { get; set; }

    [MaxLength(2048)]
    public string? CoverImageUrl { get; set; }

    [Required, MaxLength(13)]
    public required string Isbn { get; set; }

    public ICollection<Guid> AuthorIds { get; set; } = [];
}
