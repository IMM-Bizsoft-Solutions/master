#!/usr/bin/env bash
# Start ImmBiz Books locally: FastAPI backend (Supabase via .env) + React frontend.
# Usage: ./run.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend-react"
PY="$BACKEND/.venv/bin/python"
BACKEND_PORT="${BACKEND_PORT:-8000}"

# The database is hosted on Supabase (see DATABASE_URL in ./.env). There is no
# local Postgres to start. The data is already populated, so we do NOT set
# AUTO_INIT_DB — that avoids re-seeding the app's default reference data on top
# of the migrated data. Set AUTO_INIT_DB=1 manually only for a fresh/empty DB.
echo "[run] starting backend on :$BACKEND_PORT (Supabase via .env) ..."
(
  cd "$BACKEND"
  PYTHONPATH="$BACKEND" "$PY" -m uvicorn app.main:app --port "$BACKEND_PORT"
) &
BACKEND_PID=$!

echo "[run] starting frontend on :4300 ..."
(
  cd "$FRONTEND"
  npm run dev
) &
FRONTEND_PID=$!

cleanup() {
  echo
  echo "[run] shutting down ..."
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}
trap cleanup INT TERM EXIT

echo "[run] backend:  http://127.0.0.1:$BACKEND_PORT  (docs at /docs)"
echo "[run] frontend: http://localhost:4300"
echo "[run] login:    use a Supabase account, e.g. kumaraids2006@gmail.com"
echo "[run] press Ctrl+C to stop both."

wait
