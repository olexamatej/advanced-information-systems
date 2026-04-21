using LibraryInformationSystem.BL.Models.Reservation;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class ReservationMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<ReservationEntity, ReservationListModel>()
            .Map(dest => dest.TitleName, src => src.Title != null ? src.Title.TitleName : null)
            .Ignore(dest => dest.ExpiryDate!); // not on entity; computed in facade

        config.NewConfig<ReservationEntity, ReservationDetailModel>()
            .Ignore(dest => dest.ExpiryDate!)
            .Ignore(dest => dest.QueuePosition); // computed in facade

        config.NewConfig<ReservationCreateModel, ReservationEntity>();
    }
}
