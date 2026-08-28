#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-}"
if [[ -z "${VERSION}" ]]; then
  echo "Usage: npm run release -- <version>   e.g. npm run release -- 1.2.x" >&2
  exit 1
fi

APP_ROOT="$(cd ../.. && pwd)"
RELEASE_DIR="${APP_ROOT}/releases/${VERSION}"
BRANCH="release/${VERSION}"
REMOTE_URL="$(git remote get-url origin)"

if [[ -e "${RELEASE_DIR}" ]]; then
  echo "Error: ${RELEASE_DIR} already exists." >&2
  exit 1
fi

git clone -b "${BRANCH}" "${REMOTE_URL}" "${RELEASE_DIR}"
git -C "${RELEASE_DIR}" config release.branch "${BRANCH}"

cat > "${RELEASE_DIR}/.git/hooks/post-checkout" <<'HOOK'
#!/usr/bin/env bash
[[ "$3" == "1" ]] || exit 0
pinned="$(git config release.branch || true)"
[[ -n "${pinned}" ]] || exit 0
current="$(git symbolic-ref --short HEAD 2>/dev/null || echo detached)"
[[ "${current}" != "${pinned}" ]] || exit 0
git checkout -q "${pinned}"
echo "This release directory is pinned to ${pinned}; reverted checkout of ${current}." >&2
echo "To override deliberately: git config release.branch ${current}" >&2
exit 1
HOOK
chmod +x "${RELEASE_DIR}/.git/hooks/post-checkout"

echo ""
echo "Cloned ${BRANCH} into ${RELEASE_DIR} (pinned to ${BRANCH})."
echo "Next: cd ${RELEASE_DIR} && RAILS_RELATIVE_URL_ROOT=/your_path npm run deploy"
