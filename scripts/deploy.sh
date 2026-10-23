#!/usr/bin/env bash
set -euo pipefail

RAILS_DIR="apps/rails"
REACT_DIR="apps/react"
SPA_DIR="apps/spa"
APP_ROOT="$(cd ../.. && pwd)"
SHARED_PATH="${APP_ROOT}/shared"
SHARED_STORAGE_PATH="${SHARED_PATH}/storage"
SHARED_CONFIG_PATH="${SHARED_PATH}/config"
SHARED_LOG_PATH="${SHARED_PATH}/log"
CURRENT_SYMLINK="${APP_ROOT}/current"
RELEASE_RAILS_PATH="$(pwd)/${RAILS_DIR}"

if [[ ! -d "${SHARED_STORAGE_PATH}" ]]; then
  echo "Error: shared/storage not found at ${SHARED_STORAGE_PATH}." >&2
  echo "Verify this script is run from the repo root inside a releases/ subdirectory." >&2
  exit 1
fi

if [[ ! -f "${SHARED_CONFIG_PATH}/application.yml" ]]; then
  echo "Error: ${SHARED_CONFIG_PATH}/application.yml not found." >&2
  echo "Copy ${RAILS_DIR}/config/application.yml.example to ${SHARED_CONFIG_PATH}/application.yml and fill in the values before deploying." >&2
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

if [[ -e "${CURRENT_SYMLINK}" && ! -L "${CURRENT_SYMLINK}" ]]; then
  echo "Error: ${CURRENT_SYMLINK} exists but is not a symlink." >&2
  exit 1
fi

link_shared() {
  local link="$1" target="$2"
  if [[ -L "${link}" ]]; then
    echo "    Already a symlink, skipping."
  elif [[ ! -e "${link}" ]]; then
    ln -s "${target}" "${link}"
    echo "    Created symlink ${link} -> ${target}."
  elif [[ -d "${link}" && -z "$(ls -A "${link}" | grep -v '^\.keep$')" ]]; then
    rm -rf "${link}"
    ln -s "${target}" "${link}"
    echo "    Replaced empty ${link} with symlink -> ${target}."
  else
    echo "Error: ${link} exists, is not a symlink, and is not empty." >&2
    echo "Remove or convert it manually before deploying." >&2
    exit 1
  fi
}

echo ""
echo "==> Checking config symlink..."
if [[ -L "${RAILS_DIR}/config/application.yml" ]]; then
  echo "    Already a symlink, skipping."
elif [[ ! -e "${RAILS_DIR}/config/application.yml" ]]; then
  ln -s "${SHARED_CONFIG_PATH}/application.yml" "${RAILS_DIR}/config/application.yml"
  echo "    Created symlink ${RAILS_DIR}/config/application.yml -> ${SHARED_CONFIG_PATH}/application.yml."
else
  echo "Error: ${RAILS_DIR}/config/application.yml exists and is not a symlink." >&2
  echo "Remove or convert it manually before deploying." >&2
  exit 1
fi

echo ""
echo "==> Checking storage symlink..."
link_shared "${RAILS_DIR}/storage" "${SHARED_STORAGE_PATH}"

echo ""
echo "==> Checking log symlink..."
mkdir -p "${SHARED_LOG_PATH}"
link_shared "${RAILS_DIR}/log" "${SHARED_LOG_PATH}"

echo ""
echo "==> Installing Ruby gems..."
cd "${RAILS_DIR}"
bundle config set --local deployment true
bundle config set --local without 'development test'
bundle config set --local path 'vendor/bundle'
bundle install
cd - >/dev/null
echo "    Done."

echo ""
echo "==> Installing JS dependencies..."
cd "${REACT_DIR}"
npm ci
cd - >/dev/null
echo "    Done."

echo ""
echo "==> Building React bundle..."
cd "${REACT_DIR}"
RAILS_RELATIVE_URL_ROOT="$RAILS_RELATIVE_URL_ROOT" node scripts/build.mjs
cd - >/dev/null
echo "    Done."

echo ""
echo "==> Building SPA..."
cd "${SPA_DIR}"
# No package-lock.json here (bun.lock only), so npm resolves from package.json
npm install --no-audit --no-fund
npm run generate:api
npx vite build
cd - >/dev/null
echo "    Done."

echo ""
echo "==> Clobbering stale assets..."
cd "${RAILS_DIR}"
RAILS_ENV=production rails assets:clobber
rm -rf tmp/cache/assets
echo "    Done."

echo ""
echo "==> Precompiling assets..."
RAILS_ENV=production RAILS_RELATIVE_URL_ROOT="$RAILS_RELATIVE_URL_ROOT" rails assets:precompile
echo "    Done."

echo ""
echo "==> Running database migrations..."
RAILS_ENV=production rails db:migrate
cd - >/dev/null
echo "    Done."

echo ""
echo "==> Pointing current at this release..."
ln -sfn "${RELEASE_RAILS_PATH}" "${CURRENT_SYMLINK}"
echo "    ${CURRENT_SYMLINK} -> ${RELEASE_RAILS_PATH}"

echo ""
echo "==> Restarting application..."
touch "${RAILS_DIR}/tmp/restart.txt"
echo "    Done."

echo ""
echo "==> Checking application health..."
HEALTH_URL="${HEALTH_CHECK_HOST:-https://localhost}${RAILS_RELATIVE_URL_ROOT%/}/health"
HEALTH_TIMEOUT="${HEALTH_CHECK_TIMEOUT:-60}"
for ((i = 0; i < HEALTH_TIMEOUT; i++)); do
  HEALTH_STATUS=$(curl -sk -o /tmp/deploy-health-body -w '%{http_code}' "${HEALTH_URL}" || true)
  if [[ "${HEALTH_STATUS}" == "200" ]]; then
    echo "    ${HEALTH_URL} -> 200"
    echo ""
    echo "Deployment complete."
    exit 0
  fi
  sleep 1
done

echo "Error: ${HEALTH_URL} did not return 200 within ${HEALTH_TIMEOUT}s (last status: ${HEALTH_STATUS:-none})." >&2
cat /tmp/deploy-health-body 2>/dev/null >&2
echo "" >&2
exit 1
