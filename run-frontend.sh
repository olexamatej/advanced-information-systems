#!/usr/bin/env bash
# Start the Next.js frontend dev server

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/src/frontend"

echo "Frontend dir: $FRONTEND_DIR"

# Check if port 3000 is already in use by our frontend
if curl -s http://localhost:3000 >/dev/null 2>&1; then
    echo "Frontend is already running on port 3000."
    exit 0
fi

echo "Starting frontend dev server..."
cd "$FRONTEND_DIR"
exec pnpm dev
