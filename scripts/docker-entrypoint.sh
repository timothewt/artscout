#!/bin/bash
set -e

echo "Starting ArtScout backend container..."

echo "Initializing database..."
python scripts/init_database.py

echo "Starting FastAPI server..."
exec "$@"

