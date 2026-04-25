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

# Clear stale Next.js artifacts that can break Turbopack module loading.
rm -rf .next

if command -v pnpm >/dev/null 2>&1; then
    exec pnpm dev
fi

if [ -x "./node_modules/.bin/next" ]; then
    exec ./node_modules/.bin/next dev
fi

echo "Unable to start frontend: neither 'pnpm' nor './node_modules/.bin/next' is available."
exit 1
