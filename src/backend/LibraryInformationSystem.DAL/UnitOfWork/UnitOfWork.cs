using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using LibraryInformationSystem.DAL.Repositories;
using MapsterMapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore.Storage;

namespace LibraryInformationSystem.DAL.UnitOfWork;

public class UnitOfWork : IUnitOfWork
{
    private readonly LibraryDbContext _dbContext;
    private readonly UserManager<UserEntity> _userManager;
    private readonly SignInManager<UserEntity> _signInManager;
    private readonly RoleManager<RoleEntity> _roleManager;
    private readonly IMapper _mapper;
    private IDbContextTransaction? _transaction;
    

    public UnitOfWork(LibraryDbContext dbContext, UserManager<UserEntity> userManager,RoleManager<RoleEntity> roleManager,IMapper mapper)
    {
        ArgumentNullException.ThrowIfNull(dbContext);
        ArgumentNullException.ThrowIfNull(userManager);
        ArgumentNullException.ThrowIfNull(roleManager);
        _dbContext = dbContext;
        _userManager = userManager;
        _roleManager = roleManager;
        _mapper = mapper;
    }

    public IRepository<TEntity> GetRepository<TEntity>()
        where TEntity : class, IEntity
        => new Repository<TEntity>(_dbContext, _mapper);

    public async Task BeginTransactionAsync()
    {
        if (_transaction != null)
            throw new InvalidOperationException("Transaction already started");

        _transaction = await _dbContext.Database.BeginTransactionAsync();
    }

    public async Task CommitTransactionAsync()
    {
        if (_transaction == null)
            throw new InvalidOperationException("No transaction");

        await _transaction.CommitAsync();
        await _transaction.DisposeAsync();
        _transaction = null;
    }

    public async Task RollbackTransactionAsync()
    {
        if (_transaction == null)
            return;

        await _transaction.RollbackAsync();
        await _transaction.DisposeAsync();
        _transaction = null;
    }

    public UserManager<UserEntity> GetUserManager() => _userManager;

    public async ValueTask DisposeAsync() => await _dbContext.DisposeAsync().ConfigureAwait(false);
    public async Task CommitAsync() => await _dbContext.SaveChangesAsync().ConfigureAwait(false);

    public SignInManager<UserEntity> GetSignInManager() => _signInManager;
    public RoleManager<RoleEntity> GetRoleManager() => _roleManager;
}