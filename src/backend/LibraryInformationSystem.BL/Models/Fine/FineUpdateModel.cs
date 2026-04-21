namespace LibraryInformationSystem.BL.Models.Fine;

public class FineUpdateModel
{
    public Guid Id { get; set; }
    public double Amount { get; set; }
    public string? Description { get; set; }
}
