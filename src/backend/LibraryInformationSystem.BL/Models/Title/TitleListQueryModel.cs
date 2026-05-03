using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.Title;

public class TitleListQueryModel : PageQueryModel
{
    public string? Search { get; set; }
    public Genre? Genre { get; set; }
    public string? Type { get; set; }
    public bool? AvailableOnly { get; set; }
    public string? Sort { get; set; }
    public string? Direction { get; set; }
}
