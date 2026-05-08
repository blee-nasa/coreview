#!/usr/bin/env bash
set -euo pipefail

# Deployment script for CoReview production instances.
# Run from the repository root after pulling the latest changes.
#
# Usage:
#   bash scripts/deploy.sh
#
# RAILS_RELATIVE_URL_ROOT is read from shared/config/application.yml.
#
# Expected server directory layout:
#   _coreview_staging/
#     releases/
#       04202026/    <- repo root; run this script from here
#         web/
#     shared/
#       config/
#         application.yml
#       storage/
#     current -> releases/04202026/web/

# Resolve shared paths relative to repo root (../../shared/)
SHARED_PATH="$(cd ../.. && pwd)/shared"
SHARED_STORAGE_PATH="${SHARED_PATH}/storage"
SHARED_CONFIG_PATH="${SHARED_PATH}/config"

# ---------------------------------------------------------------------------
# Preflight checks
# ---------------------------------------------------------------------------

if [[ ! -d "${SHARED_STORAGE_PATH}" ]]; then
  echo "Error: shared/storage not found at ${SHARED_STORAGE_PATH}." >&2
  echo "Verify this script is run from the repo root inside a releases/ subdirectory." >&2
  exit 1
fi

if [[ ! -f "${SHARED_CONFIG_PATH}/application.yml" ]]; then
  echo "Error: ${SHARED_CONFIG_PATH}/application.yml not found." >&2
  echo "Copy web/config/application.yml.example to ${SHARED_CONFIG_PATH}/application.yml and fill in the values before deploying." >&2
  exit 1
fi

if [[ -z "${RAILS_RELATIVE_URL_ROOT:-}" ]]; then
  echo "Error: RAILS_RELATIVE_URL_ROOT is not set." >&2
  echo "Pass it on the command line: RAILS_RELATIVE_URL_ROOT=/your_path npm run deploy" >&2
  exit 1
fi

YML_URL_ROOT=$(grep '^RAILS_RELATIVE_URL_ROOT:' "${SHARED_CONFIG_PATH}/application.yml" | awk '{print $2}' | tr -d '"' || true)
if [[ -n "${YML_URL_ROOT}" ]]; then
  echo "Warning: RAILS_RELATIVE_URL_ROOT is set in application.yml (\"${YML_URL_ROOT}\")." >&2
  echo "This will conflict with Passenger's sub-URI mounting and break the running app." >&2
  echo "Clear that value in ${SHARED_CONFIG_PATH}/application.yml before deploying." >&2
  exit 1
fi

# ---------------------------------------------------------------------------
# Verify 'current' symlink points to this release
# ---------------------------------------------------------------------------

CURRENT_SYMLINK="$(cd ../.. && pwd)/current"

if [[ -L "${CURRENT_SYMLINK}" ]]; then
  CURRENT_TARGET="$(readlink -f "${CURRENT_SYMLINK}")"
  EXPECTED_TARGET="$(readlink -f "$(pwd)/web")"
  if [[ "${CURRENT_TARGET}" != "${EXPECTED_TARGET}" ]]; then
    echo "Error: The 'current' symlink does not point to this release." >&2
    echo "  current -> ${CURRENT_TARGET}" >&2
    echo "  expected: ${EXPECTED_TARGET}" >&2
    echo "Run this script from the correct release directory, or update the 'current' symlink first." >&2
    exit 1
  fi
elif [[ ! -e "${CURRENT_SYMLINK}" ]]; then
  echo "Warning: No 'current' symlink found at ${CURRENT_SYMLINK}." >&2
  echo "         This may be the first deploy. Continuing..." >&2
else
  echo "Warning: ${CURRENT_SYMLINK} exists but is not a symlink. Continuing..." >&2
fi

# ---------------------------------------------------------------------------
# Step 1: Ensure shared symlinks
# ---------------------------------------------------------------------------

echo ""
echo "==> Checking config symlink..."
if [[ -L "web/config/application.yml" ]]; then
  echo "    Already a symlink, skipping."
elif [[ ! -e "web/config/application.yml" ]]; then
  ln -s "${SHARED_CONFIG_PATH}/application.yml" web/config/application.yml
  echo "    Created symlink web/config/application.yml -> ${SHARED_CONFIG_PATH}/application.yml."
else
  echo "Error: web/config/application.yml exists and is not a symlink." >&2
  echo "Remove or convert it manually before deploying." >&2
  exit 1
fi

echo ""
echo "==> Checking storage symlink..."
if [[ -L "web/storage" ]]; then
  echo "    Already a symlink, skipping."
elif [[ ! -e "web/storage" ]]; then
  ln -s "${SHARED_STORAGE_PATH}" web/storage
  echo "    Created symlink web/storage -> ${SHARED_STORAGE_PATH}."
else
  echo "Error: web/storage exists and is not a symlink." >&2
  echo "Remove or convert it manually before deploying." >&2
  exit 1
fi

# ---------------------------------------------------------------------------
# Step 2: Install Ruby gems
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
# Step 3: Build the React bundle
# ---------------------------------------------------------------------------

echo ""
echo "==> Installing JS dependencies..."
cd react
npm ci
cd ..
echo "    Done."

echo ""
echo "==> Building React bundle..."
cd react
RAILS_RELATIVE_URL_ROOT="$RAILS_RELATIVE_URL_ROOT" node scripts/build.mjs
cd ..
echo "    Done."

# ---------------------------------------------------------------------------
# Step 4: Precompile Rails assets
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
# Step 5: Restart Phusion Passenger
# ---------------------------------------------------------------------------

echo ""
echo "==> Restarting application..."
touch web/tmp/restart.txt
echo "    Done."

echo ""
echo "Deployment complete."
