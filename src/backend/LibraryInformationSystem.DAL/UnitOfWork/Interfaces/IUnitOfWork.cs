using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using LibraryInformationSystem.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace LibraryInformationSystem.DAL.UnitOfWork;

public interface IUnitOfWork : IAsyncDisposable
{
    IRepository<TEntity> GetRepository<TEntity>() where TEntity : class, IEntity;
    UserManager<UserEntity> GetUserManager();
    RoleManager<RoleEntity> GetRoleManager();
    Task BeginTransactionAsync();
    Task CommitTransactionAsync();
    Task RollbackTransactionAsync();
    Task CommitAsync();
}
