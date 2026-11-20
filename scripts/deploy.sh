#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

BRANCH="$(git rev-parse --abbrev-ref HEAD)"

echo "==> Pulling latest ${BRANCH}..."
git pull --ff-only
echo "    Done."

echo ""
echo "==> Stopping containers..."
docker compose down
echo "    Done."

echo ""
echo "==> Rebuilding and starting containers..."
docker compose up -d --build
echo "    Done."

echo ""
echo "Deployment complete."
