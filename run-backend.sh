#!/usr/bin/env bash
# Run the .NET backend with the correct SDK path

set -euo pipefail

export PATH="$HOME/.dotnet:$PATH"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$SCRIPT_DIR/src/backend/LibraryInformationSystem.Api"

echo "Project dir: $PROJECT_DIR"

# Check if port 5156 is already in use by our backend
if curl -s http://localhost:5156/api/health >/dev/null 2>&1; then
    echo "Backend is already running on port 5156."
    exit 0
fi

echo "Starting backend..."
cd "$PROJECT_DIR"
# Use setsid to properly detach from terminal
setsid dotnet run --urls "http://localhost:5156" > /tmp/backend.log 2>&1 &

# Wait for it to come up
for i in {1..30}; do
    if curl -s http://localhost:5156/api/health >/dev/null 2>&1; then
        echo "Backend started successfully!"
        curl -s http://localhost:5156/api/health
        echo
        exit 0
    fi
    sleep 1
done

echo "Backend failed to start within 30 seconds. Logs:"
cat /tmp/backend.log
exit 1
