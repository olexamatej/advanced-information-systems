namespace LibraryInformationSystem.BL.Models.Common;

public class PageResult<T>
{
    public required IReadOnlyCollection<T> Items { get; init; }
    public int Total { get; init; }
    public int Page { get; init; }
    public int PageSize { get; init; }

    public static PageResult<T> Create(IReadOnlyCollection<T> items, int total, PageQueryModel query)
        => new()
        {
            Items = items,
            Total = total,
            Page = query.NormalizedPage,
            PageSize = query.NormalizedPageSize,
        };
}
