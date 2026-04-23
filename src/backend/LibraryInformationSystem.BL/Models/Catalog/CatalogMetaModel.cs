namespace LibraryInformationSystem.BL.Models.Catalog;

public class CatalogMetaModel
{
    public ICollection<string> Genres { get; set; } = [];
    public ICollection<string> Types { get; set; } = ["Book", "Magazine"];
}
