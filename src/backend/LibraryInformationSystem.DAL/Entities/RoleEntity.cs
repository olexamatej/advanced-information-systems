using LibraryInformationSystem.DAL.Entities.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace LibraryInformationSystem.DAL.Entities;

public class RoleEntity : IdentityRole<Guid>, IEntity
{
}