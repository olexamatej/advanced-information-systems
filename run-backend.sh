#!/usr/bin/env bash
# Run the .NET backend with the correct SDK path

set -euo pipefail

export PATH="$HOME/.dotnet:$PATH"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$SCRIPT_DIR/src/backend/LibraryInformationSystem.Api"
BUILD_LOG="/tmp/backend-build.log"
RUN_LOG="/tmp/backend.log"

echo "Project dir: $PROJECT_DIR"

# Check if port 5156 is already in use by our backend
if curl -s http://localhost:5156/api/health >/dev/null 2>&1; then
    echo "Backend is already running on port 5156."
    exit 0
fi

cd "$PROJECT_DIR"

echo "Building backend..."
if ! dotnet build /m:1 /v:minimal --disable-build-servers >"$BUILD_LOG" 2>&1; then
    echo "Backend build failed. Logs:"
    cat "$BUILD_LOG"
    exit 1
fi

echo "Starting backend..."
# Use setsid to properly detach from terminal
setsid dotnet run --no-build --urls "http://localhost:5156" >"$RUN_LOG" 2>&1 &
BACKEND_PID=$!

# Wait for it to come up
for i in {1..60}; do
    if curl -s http://localhost:5156/api/health >/dev/null 2>&1; then
        echo "Backend started successfully!"
        curl -s http://localhost:5156/api/health
        echo
        exit 0
    fi

    if ! kill -0 "$BACKEND_PID" >/dev/null 2>&1; then
        echo "Backend process exited during startup. Logs:"
        cat "$RUN_LOG"
        exit 1
    fi

    sleep 1
done

echo "Backend failed to start within 60 seconds. Logs:"
cat "$RUN_LOG"
exit 1
