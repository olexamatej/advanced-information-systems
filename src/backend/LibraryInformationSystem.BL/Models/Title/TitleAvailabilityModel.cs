namespace LibraryInformationSystem.BL.Models.Title;

public record TitleAvailabilityModel
{
    public Guid TitleId { get; set; }
    public int TotalCopies { get; set; }
    public int AvailableCopies { get; set; }
}
