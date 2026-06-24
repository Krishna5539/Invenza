#!/usr/bin/env sh
set -e

# Apply database migrations (idempotent). Falls back gracefully if Alembic
# is unavailable; the app also runs create_all on startup as a safety net.
echo "Running database migrations..."
alembic upgrade head || echo "Alembic migration step skipped/failed; continuing."

echo "Starting Uvicorn on port ${PORT:-8000}..."
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
