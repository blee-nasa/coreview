#!/usr/bin/env bash
# Read-only dump of the legacy DB into apps/rails/db/dumps. Never writes to the source.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC_ENV_FILE="${SRC_ENV_FILE:-/users0/rail_admin2/Rails/_ddtr_review/shared/config/application.yml}"
yml() { sed -nE "s/^[[:space:]]*$1:[[:space:]]*['\"]?([^'\"#]*[^'\"#[:space:]])['\"]?[[:space:]]*(#.*)?$/\1/p" "$SRC_ENV_FILE" | head -1; }

SRC_DB_HOST="${SRC_DB_HOST:-127.0.0.1}"
SRC_DB_NAME="${SRC_DB_NAME:-$(yml DB_PROD)}"
SRC_DB_USER="${SRC_DB_USER:-$(yml DB_USER)}"
SRC_DB_PASS="${SRC_DB_PASS:-$(yml DB_PASS)}"

CNF="$(mktemp)"; trap 'rm -f "$CNF"' EXIT; chmod 600 "$CNF"
printf '[client]\nhost=%s\nuser=%s\npassword=%s\n' "$SRC_DB_HOST" "$SRC_DB_USER" "$SRC_DB_PASS" > "$CNF"

VERSION="$(mysql --defaults-extra-file="$CNF" -N -e 'SELECT VERSION()')"
echo "Source version: $VERSION"

FILTER=cat
if [[ "$VERSION" =~ ^8\. && ! "$VERSION" =~ MariaDB ]]; then
  FILTER="sed -E s/DEFINER=\`[^\`]+\`@\`[^\`]+\`//g;s/utf8mb4_0900_ai_ci/utf8mb4_unicode_ci/g"
fi

mkdir -p apps/rails/db/dumps
OUT="apps/rails/db/dumps/ddtr_$(date +%Y%m%d_%H%M%S).sql.gz"
mysqldump --defaults-extra-file="$CNF" --single-transaction --skip-lock-tables --no-tablespaces \
  --routines --triggers --events --default-character-set=utf8mb4 --hex-blob "$SRC_DB_NAME" \
  | $FILTER | gzip > "$OUT"

ln -sf "$(basename "$OUT")" apps/rails/db/dumps/latest.sql.gz
echo "Wrote $OUT ($(du -h "$OUT" | cut -f1)), tables: $(zcat "$OUT" | grep -c '^CREATE TABLE')"
