namespace LibraryInformationSystem.Infrastructure.Services.Interfaces;

public interface IPasswordResetLinkFactory
{
    string CreateResetUrl(string email, string token);
}
