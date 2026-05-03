namespace LibraryInformationSystem.BL.Models.Common;

public class PageQueryModel
{
    private const int MaxPageSize = 100;

    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;

    public int NormalizedPage => Math.Max(1, Page);
    public int NormalizedPageSize => Math.Clamp(PageSize, 1, MaxPageSize);
    public int Skip => (NormalizedPage - 1) * NormalizedPageSize;
}
