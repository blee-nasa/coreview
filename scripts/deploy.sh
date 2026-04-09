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
# Step 1: Install Ruby gems
# ---------------------------------------------------------------------------

echo ""
echo "==> Installing Ruby gems..."
cd web
bundle config set --local deployment true
bundle config set --local without 'development test'
bundle config set --local path 'vendor/bundle'
bundle install
cd ..
echo "    Done."

# ---------------------------------------------------------------------------
# Step 2: Build the React bundle
# ---------------------------------------------------------------------------

echo ""
echo "==> Building React bundle..."
cd react
RAILS_RELATIVE_URL_ROOT="$RAILS_RELATIVE_URL_ROOT" node scripts/build.mjs
cd ..
echo "    Done."

# ---------------------------------------------------------------------------
# Step 3: Precompile Rails assets
# ---------------------------------------------------------------------------

echo ""
echo "==> Clobbering stale assets..."
cd web
rails assets:clobber
rm -rf tmp/cache/assets
echo "    Done."

echo ""
echo "==> Precompiling assets..."
RAILS_RELATIVE_URL_ROOT="$RAILS_RELATIVE_URL_ROOT" rails assets:precompile
cd ..
echo "    Done."

# ---------------------------------------------------------------------------
# Step 4: Restart Phusion Passenger
# ---------------------------------------------------------------------------

echo ""
echo "==> Restarting application..."
touch web/tmp/restart.txt
echo "    Done."

echo ""
echo "Deployment complete."
