FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /build

# Copy SDK version pin and solution manifest first for restore layer caching
COPY global.json ./
COPY LibraryInformationSystem.sln ./
COPY src/backend/Directory.Build.props src/backend/

# Copy only csproj files so the restore layer is cached unless deps change
COPY src/backend/LibraryInformationSystem.Api/LibraryInformationSystem.Api.csproj \
     src/backend/LibraryInformationSystem.Api/
COPY src/backend/LibraryInformationSystem.BL/LibraryInformationSystem.BL.csproj \
     src/backend/LibraryInformationSystem.BL/
COPY src/backend/LibraryInformationSystem.Common/LibraryInformationSystem.Common.csproj \
     src/backend/LibraryInformationSystem.Common/
COPY src/backend/LibraryInformationSystem.DAL/LibraryInformationSystem.DAL.csproj \
     src/backend/LibraryInformationSystem.DAL/
COPY src/backend/LibraryInformationSystem.DAL.Seeds/LibraryInformationSystem.DAL.Seeds.csproj \
     src/backend/LibraryInformationSystem.DAL.Seeds/
COPY src/backend/LibraryInformationSystem.Infrastructure/LibraryInformationSystem.Infrastructure.csproj \
     src/backend/LibraryInformationSystem.Infrastructure/

RUN dotnet restore src/backend/LibraryInformationSystem.Api/LibraryInformationSystem.Api.csproj

# Copy the rest of the source and publish
COPY src/backend/ src/backend/
RUN dotnet publish src/backend/LibraryInformationSystem.Api/LibraryInformationSystem.Api.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

RUN groupadd --system appgroup && useradd --system --gid appgroup appuser

COPY --from=build /app/publish ./

USER appuser

EXPOSE 8080
ENTRYPOINT ["dotnet", "LibraryInformationSystem.Api.dll"]
