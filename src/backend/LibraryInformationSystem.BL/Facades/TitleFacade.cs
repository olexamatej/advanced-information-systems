using LibraryInformationSystem.BL.Facades.Interfaces;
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
    public async Task<IEnumerable<TitleListModel>> GetAllAsync(Genre? genre = null, string? search = null)
    {
        var utcNow = DateTime.UtcNow;
        var query = unitOfWork.GetRepository<TitleEntity>().Get()
            .Include(t => t.Authors)
            .Include(t => t.CoverImage)
            .Include(t => t.PhysicalCopies)
            .AsQueryable();

        if (genre.HasValue)
            query = query.Where(t => t.Genre == genre.Value);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(t => t.TitleName.Contains(search));

        var entities = await query.ToListAsync();
        var activeReservationCounts = await ReservationRules.GetActiveReservationCountsByTitleAsync(
            unitOfWork,
            entities.Select(entity => entity.Id),
            utcNow);

        var models = entities.Select(e =>
        {
            var model = mapper.Map<TitleListModel>(e);
            model.AvailableCopies = ReservationRules.CountAvailableCopies(
                e,
                activeReservationCounts.GetValueOrDefault(e.Id));
            return model;
        });
        return models;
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
            TotalCopies = entity.PhysicalCopies.Count,
            AvailableCopies = ReservationRules.CountAvailableCopies(entity, activeReservationCount),
        };
    }

    public async Task<TitleDetailModel> CreateBookAsync(BookCreateModel model)
    {
        var authors = await LoadAuthorsAsync(model.AuthorIds);

        var entity = new BookEntity
        {
            Id = Guid.NewGuid(),
            TitleName = model.TitleName,
            Genre = model.Genre,
            PublicationDate = model.PublicationDate,
            Pages = model.Pages,
            Description = NormalizeDescription(model.Description),
            Isbn = model.Isbn,
            Authors = authors,
        };

        var coverImage = await ResolveCoverImageAsync(model.CoverImageId, model.CoverImageUrl);
        if (coverImage is not null)
        {
            entity.CoverImageId = coverImage.Id;
            entity.CoverImage = coverImage;
        }

        await unitOfWork.GetRepository<BookEntity>().InsertAsync(entity);
        await unitOfWork.CommitAsync();

        var created = await GetTitleQuery().FirstOrDefaultAsync(t => t.Id == entity.Id)
            ?? throw new KeyNotFoundException($"Title {entity.Id} not found.");
        return MapTitleDetail(created, activeReservationCount: 0);
    }

    public async Task<TitleDetailModel> CreateMagazineAsync(MagazineCreateModel model)
    {
        var authors = await LoadAuthorsAsync(model.AuthorIds);

        var entity = new MagazineEntity
        {
            Id = Guid.NewGuid(),
            TitleName = model.TitleName,
            Genre = model.Genre,
            PublicationDate = model.PublicationDate,
            Pages = model.Pages,
            Description = NormalizeDescription(model.Description),
            Issn = model.Issn,
            Authors = authors,
        };

        var coverImage = await ResolveCoverImageAsync(model.CoverImageId, model.CoverImageUrl);
        if (coverImage is not null)
        {
            entity.CoverImageId = coverImage.Id;
            entity.CoverImage = coverImage;
        }

        await unitOfWork.GetRepository<MagazineEntity>().InsertAsync(entity);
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
