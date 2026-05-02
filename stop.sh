#!/usr/bin/env bash
set -euo pipefail

log() { echo "[stop] $*"; }

# Stop screen sessions
log "Stopping screen sessions..."
screen -S backend -X quit 2>/dev/null || true
screen -S frontend -X quit 2>/dev/null || true

# Kill backend (port 5156)
log "Stopping backend..."
if lsof -t -i:5156 >/dev/null 2>&1; then
  kill "$(lsof -t -i:5156)" 2>/dev/null || true
  sleep 1
  if lsof -t -i:5156 >/dev/null 2>&1; then
    kill -9 "$(lsof -t -i:5156)" 2>/dev/null || true
  fi
fi

# Kill frontend (next-server)
log "Stopping frontend..."
if pgrep -f "next-server" >/dev/null 2>&1; then
  pgrep -f "next-server" | while read -r pid; do
    kill "$pid" 2>/dev/null || true
  done
fi
sleep 1
if pgrep -f "next-server" >/dev/null 2>&1; then
  pgrep -f "next-server" | while read -r pid; do
    kill -9 "$pid" 2>/dev/null || true
  done
fi

log "All services stopped."
