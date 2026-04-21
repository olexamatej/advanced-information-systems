namespace LibraryInformationSystem.Api.Auth;

public interface IOwnedResource
{
    Guid OwnerId { get; }
}
