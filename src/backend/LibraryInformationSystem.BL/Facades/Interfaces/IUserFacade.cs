using LibraryInformationSystem.BL.Models.Common;
using LibraryInformationSystem.BL.Models.User;

namespace LibraryInformationSystem.BL.Facades.Interfaces;

public interface IUserFacade
{
    Task<PageResult<UserListModel>> GetAllAsync(UserListQueryModel query);
    Task<UserDetailModel?> GetByIdAsync(Guid id);
    Task<UserDetailModel> CreateAsync(UserCreateModel model);
    Task<UserDetailModel> UpdateAsync(UserUpdateModel model);
    Task<UserDetailModel> SetBannedAsync(Guid id, bool banned);
    Task<UserDetailModel> UpdateRoleAsync(UserRoleUpdateModel model);
}
