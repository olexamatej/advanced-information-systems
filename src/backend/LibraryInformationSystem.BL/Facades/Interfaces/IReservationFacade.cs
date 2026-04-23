using LibraryInformationSystem.BL.Models.Reservation;
using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IReservationFacade
{
    Task<IEnumerable<ReservationListModel>> GetAllAsync(Guid? userId = null, ReservationState? state = null);
    Task<ReservationDetailModel?> GetByIdAsync(Guid id);
    Task<ReservationDetailModel> CreateAsync(ReservationCreateModel model);
    Task CancelAsync(Guid id);
}
