using LibraryInformationSystem.BL.Models.Title;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class TitleMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<TitleEntity, TitleListModel>()
            .Map(dest => dest.TitleName, src => src.TitleName)
            .Map(dest => dest.CoverImage, src => src.CoverImage != null ? src.CoverImage.Url : null)
            .Map(dest => dest.Type, src => src is BookEntity ? "Book" : "Magazine")
            .Map(dest => dest.Isbn, src => src is BookEntity ? ((BookEntity)src).Isbn : null)
            .Map(dest => dest.Issn, src => src is MagazineEntity ? ((MagazineEntity)src).Issn : null)
            .Map(dest => dest.TotalCopies, src => src.PhysicalCopies.Count)
            .Ignore(dest => dest.AvailableCopies); // computed in facade

        config.NewConfig<TitleEntity, TitleDetailModel>()
            .Map(dest => dest.TitleName, src => src.TitleName)
            .Map(dest => dest.CoverImage, src => src.CoverImage != null ? src.CoverImage.Url : null)
            .Map(dest => dest.Type, src => src is BookEntity ? "Book" : "Magazine")
            .Map(dest => dest.Isbn, src => src is BookEntity ? ((BookEntity)src).Isbn : null)
            .Map(dest => dest.Issn, src => src is MagazineEntity ? ((MagazineEntity)src).Issn : null)
            .Map(dest => dest.TotalCopies, src => src.PhysicalCopies.Count)
            .Ignore(dest => dest.AvailableCopies); // computed in facade
        
        // All scalar fields match by convention; Authors and cover image are set manually in the facade.
        config.NewConfig<BookCreateModel, BookEntity>()
            .Ignore(dest => dest.CoverImage)
            .Ignore(dest => dest.CoverImageId);

        config.NewConfig<MagazineCreateModel, MagazineEntity>()
            .Ignore(dest => dest.CoverImage)
            .Ignore(dest => dest.CoverImageId);

        // Cover image relation is handled manually in the facade from either file id or plain URL.
        config.NewConfig<TitleUpdateModel, TitleEntity>()
            .Ignore(dest => dest.CoverImage)
            .Ignore(dest => dest.CoverImageId);
    }
}
