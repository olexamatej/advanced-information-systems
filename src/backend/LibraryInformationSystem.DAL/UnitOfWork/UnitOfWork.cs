using LibraryInformationSystem.DAL.Entities;
using LibraryInformationSystem.DAL.Entities.Interfaces;
using LibraryInformationSystem.DAL.Repositories;
using MapsterMapper;
using Microsoft.AspNetCore.Identity;

namespace LibraryInformationSystem.DAL.UnitOfWork;

public class UnitOfWork : IUnitOfWork
{
    private readonly LibraryDbContext _dbContext;
    private readonly UserManager<UserEntity> _userManager;
    private readonly SignInManager<UserEntity> _signInManager;
    private readonly RoleManager<RoleEntity> _roleManager;
    private readonly IMapper _mapper;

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



    public UserManager<UserEntity> GetUserManager() => _userManager;

    public async ValueTask DisposeAsync() => await _dbContext.DisposeAsync().ConfigureAwait(false);
    public async Task CommitAsync() => await _dbContext.SaveChangesAsync().ConfigureAwait(false);

    public SignInManager<UserEntity> GetSignInManager() => _signInManager;
    public RoleManager<RoleEntity> GetRoleManager() => _roleManager;
}