#!/usr/bin/env bash
set -euo pipefail

# Deployment script for CoReview production instances.
# Run from the repository root after pulling the latest changes.
#
# Requires a .env file in the repository root. Copy .env.example and set
# RAILS_RELATIVE_URL_ROOT for this instance before running.
#
# Usage:
#   bash scripts/deploy.sh

# ---------------------------------------------------------------------------
# Load configuration
# ---------------------------------------------------------------------------

if [[ ! -f .env ]]; then
  echo "Error: .env not found. Copy .env.example and configure it for this instance." >&2
  exit 1
fi

source .env

if [[ -z "${RAILS_RELATIVE_URL_ROOT:-}" ]]; then
  echo "Error: RAILS_RELATIVE_URL_ROOT is not set in .env." >&2
  exit 1
fi

echo "Deploying with RAILS_RELATIVE_URL_ROOT=$RAILS_RELATIVE_URL_ROOT"

# ---------------------------------------------------------------------------
# Step 1: Build the React bundle
# ---------------------------------------------------------------------------

echo ""
echo "==> Building React bundle..."
npx esbuild src/index.js \
  --bundle \
  --format=iife \
  --external:react \
  --jsx=transform \
  --outfile=web/app/assets/javascripts/react-bundle.js
echo "    Done."

# ---------------------------------------------------------------------------
# Step 2: Precompile Rails assets
# ---------------------------------------------------------------------------

echo ""
echo "==> Clobbering stale assets..."
cd web
RAILS_ENV=production rails assets:clobber
rm -rf tmp/cache/assets
echo "    Done."

echo ""
echo "==> Precompiling assets..."
RAILS_ENV=production RAILS_RELATIVE_URL_ROOT="$RAILS_RELATIVE_URL_ROOT" rails assets:precompile
cd ..
echo "    Done."

# ---------------------------------------------------------------------------
# Step 3: Restart Phusion Passenger
# ---------------------------------------------------------------------------

echo ""
echo "==> Restarting application..."
touch web/tmp/restart.txt
echo "    Done."

echo ""
echo "Deployment complete."
