using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.Options;
using MapsterMapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace LibraryInformationSystem.DAL.UnitOfWork;

public class UnitOfWorkFactory(LibraryDbContext dbContext,UserManager<UserEntity> userManager,RoleManager<RoleEntity> roleManager, IMapper modelMapper, IServiceProvider provider,DALOptions options) : IUnitOfWorkFactory
{
    public IUnitOfWork Create()
    {
        return new UnitOfWork(dbContext, userManager, roleManager, modelMapper);
    }
}