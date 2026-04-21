using LibraryInformationSystem.BL.Models.Borrow;
using LibraryInformationSystem.DAL.Entities;
using Mapster;

namespace LibraryInformationSystem.BL.Mappers;

public class BorrowMapperProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.NewConfig<BorrowEntity, BorrowListModel>();

        config.NewConfig<BorrowEntity, BorrowDetailModel>();

        config.NewConfig<BorrowCreateModel, BorrowEntity>();
    }
}
