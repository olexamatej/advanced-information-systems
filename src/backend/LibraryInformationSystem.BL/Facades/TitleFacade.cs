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
        var utcNow = DateTime.UtcNow;
        var query = unitOfWork.GetRepository<TitleEntity>().Get()
            .Include(t => t.Authors)
            .Include(t => t.CoverImage)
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
            query = query.Where(t => t.PhysicalCopies.Any(c => c.State == PhysicalCopyState.Available || c.State == PhysicalCopyState.Reserved));

        query = (listQuery.Sort, listQuery.Direction?.Equals("desc", StringComparison.OrdinalIgnoreCase) == true) switch
        {
            ("publicationDate", true) => query.OrderByDescending(t => t.PublicationDate),
            ("publicationDate", false) => query.OrderBy(t => t.PublicationDate),
            ("availableCopies", true) => query.OrderByDescending(t => t.PhysicalCopies.Count(c => c.State == PhysicalCopyState.Available || c.State == PhysicalCopyState.Reserved)),
            ("availableCopies", false) => query.OrderBy(t => t.PhysicalCopies.Count(c => c.State == PhysicalCopyState.Available || c.State == PhysicalCopyState.Reserved)),
            ("titleName", true) => query.OrderByDescending(t => t.TitleName),
            _ => query.OrderBy(t => t.TitleName),
        };

        var total = await query.CountAsync();
        var entities = await query
            .Skip(listQuery.Skip)
            .Take(listQuery.NormalizedPageSize)
            .ToListAsync();

        var titleIds = entities.Select(e => e.Id).ToList();
        var copyCounts = await unitOfWork.GetRepository<PhysicalCopyEntity>().Get()
            .Where(c => titleIds.Contains(c.TitleId))
            .GroupBy(c => c.TitleId)
            .Select(g => new
            {
                TitleId = g.Key,
                Total = g.Count(c => c.State != PhysicalCopyState.Lost),
                AvailableOrReserved = g.Count(c => c.State == PhysicalCopyState.Available || c.State == PhysicalCopyState.Reserved),
            })
            .ToDictionaryAsync(x => x.TitleId);

        var activeReservationCounts = await ReservationRules.GetActiveReservationCountsByTitleAsync(
            unitOfWork,
            titleIds,
            utcNow);

        var models = entities.Select(e =>
        {
            var model = mapper.Map<TitleListModel>(e);
            var copyInfo = copyCounts.GetValueOrDefault(e.Id);
            var availableCopies = ReservationRules.CountAvailableCopies(copyInfo?.AvailableOrReserved ?? 0, activeReservationCounts.GetValueOrDefault(e.Id));
            model.TotalCopies = copyInfo?.Total ?? 0;
            model.AvailableCopies = availableCopies;
            return model;
        }).ToList();
        return PageResult<TitleListModel>.Create(models, total, listQuery);
    }

    public async Task<TitleDetailModel?> GetByIdAsync(Guid id)
    {
        var utcNow = DateTime.UtcNow;
        var entity = await GetTitleQuery().FirstOrDefaultAsync(t => t.Id == id);

        if (entity is null) return null;
        var activeReservationCount = await ReservationRules.CountActiveReservationsAsync(unitOfWork, entity.Id, utcNow);
        return MapTitleDetail(entity, activeReservationCount);
    }

    public async Task<TitleAvailabilityModel?> GetAvailabilityAsync(Guid id)
    {
        var utcNow = DateTime.UtcNow;
        var entity = await unitOfWork.GetRepository<TitleEntity>().Get()
            .Include(t => t.PhysicalCopies)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (entity is null) return null;

        var activeReservationCount = await ReservationRules.CountActiveReservationsAsync(unitOfWork, id, utcNow);

        return new TitleAvailabilityModel
        {
            TitleId = entity.Id,
            TotalCopies = entity.PhysicalCopies.Count(c => c.State != PhysicalCopyState.Lost),
            AvailableCopies = ReservationRules.CountAvailableCopies(entity, activeReservationCount),
        };
    }

    public async Task<TitleDetailModel> CreateAsync(TitleCreateModel model)
    {
        var authors = await LoadAuthorsAsync(model.AuthorIds);
        var entityId = Guid.NewGuid();

        TitleEntity entity = model.Type switch
        {
            "Book" => new BookEntity
            {
                Id = entityId,
                TitleName = model.TitleName,
                Genre = model.Genre,
                PublicationDate = model.PublicationDate,
                Pages = model.Pages,
                Description = NormalizeDescription(model.Description),
                Isbn = model.Isbn ?? throw new DomainException("Isbn is required for a Book."),
                Authors = authors,
            },
            "Magazine" => new MagazineEntity
            {
                Id = entityId,
                TitleName = model.TitleName,
                Genre = model.Genre,
                PublicationDate = model.PublicationDate,
                Pages = model.Pages,
                Description = NormalizeDescription(model.Description),
                Issn = model.Issn ?? throw new DomainException("Issn is required for a Magazine."),
                Authors = authors,
            },
            _ => throw new DomainException($"Unknown type '{model.Type}'. Valid values are 'Book' and 'Magazine'."),
        };

        var coverImage = await ResolveCoverImageAsync(model.CoverImageId, model.CoverImageUrl);
        if (coverImage is not null)
        {
            entity.CoverImageId = coverImage.Id;
            entity.CoverImage = coverImage;
        }

        switch (entity)
        {
            case BookEntity book:
                await unitOfWork.GetRepository<BookEntity>().InsertAsync(book);
                break;
            case MagazineEntity magazine:
                await unitOfWork.GetRepository<MagazineEntity>().InsertAsync(magazine);
                break;
        }

        await unitOfWork.CommitAsync();

        var created = await GetTitleQuery().FirstOrDefaultAsync(t => t.Id == entity.Id)
            ?? throw new KeyNotFoundException($"Title {entity.Id} not found.");
        return MapTitleDetail(created, activeReservationCount: 0);
    }

    public async Task<TitleDetailModel> UpdateAsync(TitleUpdateModel model)
    {
        var existing = await GetTitleQuery(tracked: true)
            .FirstOrDefaultAsync(t => t.Id == model.Id)
            ?? throw new KeyNotFoundException($"Title {model.Id} not found.");

        existing.TitleName = model.TitleName;
        existing.Genre = model.Genre;
        existing.PublicationDate = model.PublicationDate;
        existing.Pages = model.Pages;
        existing.Description = NormalizeDescription(model.Description);

        if (model.CoverImageUrl is not null)
        {
            if (string.IsNullOrWhiteSpace(model.CoverImageUrl))
            {
                existing.CoverImageId = null;
                existing.CoverImage = null;
            }
            else
            {
                var coverImage = await ResolveCoverImageAsync(null, model.CoverImageUrl);
                existing.CoverImageId = coverImage!.Id;
                existing.CoverImage = coverImage;
            }
        }
        else if (model.CoverImageId.HasValue)
        {
            var coverImage = await ResolveCoverImageAsync(model.CoverImageId, null);
            existing.CoverImageId = coverImage!.Id;
            existing.CoverImage = coverImage;
        }

        existing.Authors = await LoadAuthorsAsync(model.AuthorIds);

        await unitOfWork.CommitAsync();

        var updated = await GetTitleQuery().FirstOrDefaultAsync(t => t.Id == model.Id)
            ?? throw new KeyNotFoundException($"Title {model.Id} not found.");
        var activeReservationCount = await ReservationRules.CountActiveReservationsAsync(unitOfWork, model.Id, DateTime.UtcNow);
        return MapTitleDetail(updated, activeReservationCount);
    }

    public async Task DeleteAsync(Guid id)
    {
        await unitOfWork.GetRepository<TitleEntity>().DeleteAsync(id);
        await unitOfWork.CommitAsync();
    }

    private static string? NormalizeDescription(string? description)
        => string.IsNullOrWhiteSpace(description) ? null : description.Trim();

    private IQueryable<TitleEntity> GetTitleQuery(bool tracked = false)
        => unitOfWork.GetRepository<TitleEntity>().Get(tracked)
            .Include(t => t.Authors)
            .Include(t => t.CoverImage)
            .Include(t => t.PhysicalCopies);

    private TitleDetailModel MapTitleDetail(TitleEntity entity, int activeReservationCount)
    {
        var model = mapper.Map<TitleDetailModel>(entity);
        model.AvailableCopies = ReservationRules.CountAvailableCopies(entity, activeReservationCount);
        return model;
    }

    private async Task<List<AuthorEntity>> LoadAuthorsAsync(IEnumerable<Guid> authorIds)
    {
        var authorIdList = authorIds.Distinct().ToList();
        var authors = await unitOfWork.GetRepository<AuthorEntity>().Get(true)
            .Where(a => authorIdList.Contains(a.Id))
            .ToListAsync();

        var missingAuthorIds = authorIdList.Except(authors.Select(a => a.Id)).ToList();
        if (missingAuthorIds.Count > 0)
            throw new DomainException($"Author(s) not found: {string.Join(", ", missingAuthorIds)}.");

        return authors;
    }

    private async Task<FileEntity?> ResolveCoverImageAsync(Guid? coverImageId, string? coverImageUrl)
    {
        var normalizedUrl = NormalizeCoverImageUrl(coverImageUrl);
        if (normalizedUrl is not null)
        {
            var fileRepository = unitOfWork.GetRepository<FileEntity>();
            var existingFile = await fileRepository.Get(true)
                .FirstOrDefaultAsync(file => file.Url == normalizedUrl);

            if (existingFile is not null)
            {
                return existingFile;
            }

            var fileEntity = new FileEntity
            {
                Id = Guid.NewGuid(),
                Url = normalizedUrl,
                Key = $"external-url/{Guid.NewGuid()}",
                FileType = "image/external-url",
                UploadDate = DateTime.UtcNow,
            };

            await fileRepository.InsertAsync(fileEntity);
            return fileEntity;
        }

        if (!coverImageId.HasValue)
        {
            return null;
        }

        var existingById = await unitOfWork.GetRepository<FileEntity>().Get(true)
            .FirstOrDefaultAsync(file => file.Id == coverImageId.Value);

        return existingById
            ?? throw new DomainException($"Cover image file {coverImageId.Value} not found.");
    }

    private static string? NormalizeCoverImageUrl(string? coverImageUrl)
    {
        if (coverImageUrl is null)
        {
            return null;
        }

        var trimmedUrl = coverImageUrl.Trim();
        if (trimmedUrl.Length == 0)
        {
            return null;
        }

        if (trimmedUrl.StartsWith("/"))
        {
            return trimmedUrl;
        }

        if (Uri.TryCreate(trimmedUrl, UriKind.Absolute, out var parsedUrl) &&
            (parsedUrl.Scheme == Uri.UriSchemeHttp || parsedUrl.Scheme == Uri.UriSchemeHttps))
        {
            return trimmedUrl;
        }

        throw new DomainException("Cover image URL must be an absolute http(s) URL or start with '/'.");
    }
}
