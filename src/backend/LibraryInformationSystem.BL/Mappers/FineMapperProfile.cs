using LibraryInformationSystem.BL.Models.Fine;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class FineMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<FineEntity, FineListModel>()
            .Map(dest => dest.PayDate, src => src.Paid ? (DateTime?)src.PayDate : null);

        config.NewConfig<FineEntity, FineDetailModel>()
            .Map(dest => dest.PayDate, src => src.Paid ? (DateTime?)src.PayDate : null);

        config.NewConfig<FineCreateModel, FineEntity>();
    }
}
