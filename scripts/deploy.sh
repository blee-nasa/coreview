#!/usr/bin/env bash
set -euo pipefail

# Deployment script for CoReview production instances.
# Run from the repository root after pulling the latest changes.
#
# Usage:
#   RAILS_RELATIVE_URL_ROOT=/coreview_staging bash scripts/deploy.sh

if [[ -z "${RAILS_RELATIVE_URL_ROOT:-}" ]]; then
  echo "Error: RAILS_RELATIVE_URL_ROOT is not set." >&2
  echo "Usage: RAILS_RELATIVE_URL_ROOT=/your_app_path bash scripts/deploy.sh" >&2
  exit 1
fi

# ---------------------------------------------------------------------------
# Step 1: Build the React bundle
# ---------------------------------------------------------------------------

echo ""
echo "==> Building React bundle..."
cd react
npx esbuild src/index.ts --bundle --format=iife --external:react --jsx=transform --tsconfig=tsconfig.json "--banner:js=var require=function(m){return{react:React}[m];};" --outfile=../web/app/assets/javascripts/react-bundle.js
cd ..
echo "    Done."

# ---------------------------------------------------------------------------
# Step 2: Precompile Rails assets
# ---------------------------------------------------------------------------

echo ""
echo "==> Clobbering stale assets..."
cd web
rails assets:clobber
rm -rf tmp/cache/assets
echo "    Done."

echo ""
echo "==> Precompiling assets..."
rails assets:precompile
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
