using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace LibraryInformationSystem.Api.Auth;

public class OwnerOrStaffHandler : AuthorizationHandler<OwnerOrStaffRequirement, IOwnedResource>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        OwnerOrStaffRequirement requirement,
        IOwnedResource resource)
    {
        var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId is null)
            return Task.CompletedTask;

        var isOwner = resource.OwnerId == Guid.Parse(userId);
        var isStaff = context.User.IsInRole(Roles.Admin) || context.User.IsInRole(Roles.Employee);

        if (isOwner || isStaff)
            context.Succeed(requirement);

        return Task.CompletedTask;
    }
}
