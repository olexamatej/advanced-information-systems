using LibraryInformationSystem.BL.Facades.Interfaces;
using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.Title;
using LibraryInformationSystem.Common.Enums;
using LibraryInformationSystem.Common.Exceptions;
using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.UnitOfWork;
using MapsterMapper;
using Microsoft.EntityFrameworkCore;

namespace LibraryInformationSystem.BL.Facades;

public class TitleFacade(IUnitOfWork unitOfWork, IMapper mapper) : ITitleFacade
{
    public async Task<PageResult<TitleListModel>> GetAllAsync(TitleListQueryModel listQuery)
    {
        var query = unitOfWork.GetRepository<TitleEntity>().Get()
            .Include(t => t.Authors)
            .Include(t => t.CoverImage)
            .Include(t => t.PhysicalCopies)
            .AsQueryable();

        if (listQuery.Genre.HasValue)
            query = query.Where(t => t.Genre == listQuery.Genre.Value);

        if (!string.IsNullOrWhiteSpace(listQuery.Search))
        {
            var search = listQuery.Search.Trim();
            query = query.Where(t =>
                t.TitleName.Contains(search) ||
                t.Authors.Any(a => a.Name.Contains(search) || a.Surname.Contains(search)));
        }

        if (!string.IsNullOrWhiteSpace(listQuery.Type))
            query = listQuery.Type switch
            {
                "Book" => query.Where(t => t is BookEntity),
                "Magazine" => query.Where(t => t is MagazineEntity),
                _ => query,
            };

        if (listQuery.AvailableOnly == true)
            query = query.Where(t => t.PhysicalCopies.Any(c => c.State == PhysicalCopyState.Available));

        query = (listQuery.Sort, listQuery.Direction?.Equals("desc", StringComparison.OrdinalIgnoreCase) == true) switch
        {
            ("publicationDate", true) => query.OrderByDescending(t => t.PublicationDate),
            ("publicationDate", false) => query.OrderBy(t => t.PublicationDate),
            ("availableCopies", true) => query.OrderByDescending(t => t.PhysicalCopies.Count(c => c.State == PhysicalCopyState.Available)),
            ("availableCopies", false) => query.OrderBy(t => t.PhysicalCopies.Count(c => c.State == PhysicalCopyState.Available)),
            ("titleName", true) => query.OrderByDescending(t => t.TitleName),
            _ => query.OrderBy(t => t.TitleName),
        };

        var total = await query.CountAsync();
        var entities = await query
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();
        var models = entities.Select(e =>
        {
            var model = mapper.Map<TitleListModel>(e);
            model.AvailableCopies = CountAvailableCopies(e);
            return model;
        }).ToList();
        return PageResult<TitleListModel>.Create(models, total, listQuery);
    }

    public async Task<TitleDetailModel?> GetByIdAsync(Guid id)
    {
        var entity = await unitOfWork.GetRepository<TitleEntity>().Get()
            .Include(t => t.Authors)
            .Include(t => t.CoverImage)
            .Include(t => t.PhysicalCopies)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (entity is null) return null;
        var model = mapper.Map<TitleDetailModel>(entity);
        model.AvailableCopies = CountAvailableCopies(entity);
        return model;
    }

    public async Task<TitleAvailabilityModel?> GetAvailabilityAsync(Guid id)
    {
        var entity = await unitOfWork.GetRepository<TitleEntity>().Get()
            .Include(t => t.PhysicalCopies)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (entity is null) return null;

        return new TitleAvailabilityModel
        {
            TitleId = entity.Id,
            TotalCopies = entity.PhysicalCopies.Count,
            AvailableCopies = CountAvailableCopies(entity),
        };
    }

    public async Task<TitleDetailModel> CreateAsync(TitleCreateModel model)
    {
        var authors = await unitOfWork.GetRepository<AuthorEntity>().Get(true)
            .Where(a => model.AuthorIds.Contains(a.Id))
            .ToListAsync();

        var missingAuthorIds = model.AuthorIds.Except(authors.Select(a => a.Id)).ToList();
        if (missingAuthorIds.Count > 0)
            throw new DomainException($"Author(s) not found: {string.Join(", ", missingAuthorIds)}.");

        var id = Guid.NewGuid();
        TitleEntity created = model.Type switch
        {
            "Book" => await unitOfWork.GetRepository<BookEntity>().InsertAsync(new BookEntity
            {
                Id = id,
                TitleName = model.TitleName,
                Genre = model.Genre,
                PublicationDate = model.PublicationDate,
                Pages = model.Pages,
                Description = model.Description,
                CoverImageId = model.CoverImageId,
                Isbn = model.Isbn ?? throw new DomainException("Isbn is required for a Book."),
                Authors = authors,
            }),
            "Magazine" => await unitOfWork.GetRepository<MagazineEntity>().InsertAsync(new MagazineEntity
            {
                Id = id,
                TitleName = model.TitleName,
                Genre = model.Genre,
                PublicationDate = model.PublicationDate,
                Pages = model.Pages,
                Description = model.Description,
                CoverImageId = model.CoverImageId,
                Issn = model.Issn ?? throw new DomainException("Issn is required for a Magazine."),
                Authors = authors,
            }),
            _ => throw new DomainException($"Unknown type '{model.Type}'. Valid values are 'Book' and 'Magazine'."),
        };

        await unitOfWork.CommitAsync();
        return mapper.Map<TitleDetailModel>(created);
    }

    public async Task<TitleDetailModel> UpdateAsync(TitleUpdateModel model)
    {
        var existing = await unitOfWork.GetRepository<TitleEntity>().Get(true)
            .Include(t => t.Authors)
            .FirstOrDefaultAsync(t => t.Id == model.Id)
            ?? throw new KeyNotFoundException($"Title {model.Id} not found.");

        mapper.Map(model, existing);
        if (model.CoverImageId.HasValue)
            existing.CoverImageId = model.CoverImageId.Value;
        existing.Authors = await unitOfWork.GetRepository<AuthorEntity>().Get(true)
            .Where(a => model.AuthorIds.Contains(a.Id))
            .ToListAsync();

        await unitOfWork.CommitAsync();
        
        var updated = await unitOfWork.GetRepository<TitleEntity>().Get()
            .Include(t => t.PhysicalCopies).Include(t => t.Authors)
            .FirstOrDefaultAsync(t => t.Id == model.Id) ?? throw new KeyNotFoundException($"Title {model.Id} not found.");
        return mapper.Map<TitleDetailModel>(updated) with { AvailableCopies = CountAvailableCopies(updated) };
    }

    public async Task DeleteAsync(Guid id)
    {
        await unitOfWork.GetRepository<TitleEntity>().DeleteAsync(id);
        await unitOfWork.CommitAsync();
    }

    private static int CountAvailableCopies(TitleEntity title)
        => title.PhysicalCopies.Count(c => c.State == PhysicalCopyState.Available);
}
