#!/usr/bin/env bash
set -euo pipefail

# Deployment script for CoReview production instances.
# Run from the repository root after pulling the latest changes.
#
# Usage:
#   bash scripts/deploy.sh

# ---------------------------------------------------------------------------
# Step 1: Build the React bundle
# ---------------------------------------------------------------------------

echo ""
echo "==> Building React bundle..."
cd react
npm install
npm run build
cd ..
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
RAILS_ENV=production rails assets:precompile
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
