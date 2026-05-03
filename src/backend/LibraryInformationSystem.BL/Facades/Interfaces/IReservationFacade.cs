using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.Reservation;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IReservationFacade
{
    Task<PageResult<ReservationListModel>> GetAllAsync(ReservationListQueryModel query);
    Task<ReservationDetailModel?> GetByIdAsync(Guid id);
    Task<ReservationDetailModel> CreateAsync(ReservationCreateModel model);
    Task CancelAsync(Guid id);
}
