#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-}"
if [[ -z "${VERSION}" ]]; then
  echo "Usage: npm run rollback -- <version>   e.g. npm run rollback -- 1.0.x" >&2
  exit 1
fi

APP_ROOT="$(cd ../.. && pwd)"
CURRENT_SYMLINK="${APP_ROOT}/current"
TARGET_RAILS_PATH="${APP_ROOT}/releases/${VERSION}/apps/rails"

if [[ ! -d "${TARGET_RAILS_PATH}" ]]; then
  echo "Error: release ${VERSION} not found at ${TARGET_RAILS_PATH}." >&2
  exit 1
fi

if [[ ! -d "${TARGET_RAILS_PATH}/vendor/bundle" ]]; then
  echo "Error: release ${VERSION} has never been deployed (no vendor/bundle). Deploy it first." >&2
  exit 1
fi

if [[ -L "${CURRENT_SYMLINK}" ]]; then
  CURRENT_RAILS_PATH="$(readlink -f "${CURRENT_SYMLINK}")"
  EXTRA_MIGRATIONS="$(comm -23 \
    <(ls "${CURRENT_RAILS_PATH}/db/migrate" | sort) \
    <(ls "${TARGET_RAILS_PATH}/db/migrate" | sort))"
  if [[ -n "${EXTRA_MIGRATIONS}" ]]; then
    echo "Warning: these migrations were applied by the current release but are unknown to ${VERSION}:" >&2
    echo "${EXTRA_MIGRATIONS}" | sed 's/^/    /' >&2
    echo "The database schema will be ahead of the rolled-back code." >&2
    echo "" >&2
  fi
fi

echo "==> Pointing current at ${VERSION}..."
ln -sfn "${TARGET_RAILS_PATH}" "${CURRENT_SYMLINK}"
echo "    ${CURRENT_SYMLINK} -> ${TARGET_RAILS_PATH}"

echo ""
echo "==> Restarting application..."
touch "${TARGET_RAILS_PATH}/tmp/restart.txt"
echo "    Done."

echo ""
echo "Rollback to ${VERSION} complete."
