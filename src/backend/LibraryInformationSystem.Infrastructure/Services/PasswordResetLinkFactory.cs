using System.Text;
using LibraryInformationSystem.Infrastructure.Options;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Options;

namespace LibraryInformationSystem.Infrastructure.Services;

public class PasswordResetLinkFactory(IOptions<FrontendOptions> frontendOptions) : IPasswordResetLinkFactory
{
    public string CreateResetUrl(string email, string token)
    {
        var options = frontendOptions.Value;
        var publicUrl = string.IsNullOrWhiteSpace(options.PublicUrl)
            ? options.Origin
            : options.PublicUrl;

        var baseUrl = new Uri(new Uri(publicUrl.TrimEnd('/') + "/"), options.PasswordResetPath.TrimStart('/')).ToString();
        var encodedToken = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

        return QueryHelpers.AddQueryString(baseUrl, new Dictionary<string, string?>
        {
            ["email"] = email,
            ["token"] = encodedToken,
        });
    }
}
