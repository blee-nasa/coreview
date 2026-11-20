#!/usr/bin/env bash
# Compares row counts and schema_migrations between the legacy DB (read-only SELECTs) and the Docker DB.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC_ENV_FILE="${SRC_ENV_FILE:-/users0/rail_admin2/Rails/_ddtr_review/shared/config/application.yml}"
yml() { sed -nE "s/^[[:space:]]*$1:[[:space:]]*['\"]?([^'\"#]*[^'\"#[:space:]])['\"]?[[:space:]]*(#.*)?$/\1/p" "$SRC_ENV_FILE" | head -1; }
envval() { sed -nE "s/^$1=(.*)$/\1/p" .env | head -1; }

SRC_DB_NAME="${SRC_DB_NAME:-$(yml DB_PROD)}"
DB_PASS="${DB_PASS:-$(envval DB_PASS)}"
DB_NAME="${DB_NAME:-$(envval DB_NAME)}"; DB_NAME="${DB_NAME:-coreview_dev}"

CNF="$(mktemp)"; trap 'rm -f "$CNF"' EXIT; chmod 600 "$CNF"
printf '[client]\nhost=%s\nuser=%s\npassword=%s\n' "${SRC_DB_HOST:-127.0.0.1}" "${SRC_DB_USER:-$(yml DB_USER)}" "${SRC_DB_PASS:-$(yml DB_PASS)}" > "$CNF"

src() { mysql --defaults-extra-file="$CNF" -N "$SRC_DB_NAME" -e "$1"; }
dst() { docker compose exec -T -e MYSQL_PWD="$DB_PASS" mariadb mariadb -uroot -N "$DB_NAME" -e "$1"; }

fail=0
for t in $(src 'SHOW TABLES'); do
  a="$(src "SELECT COUNT(*) FROM \`$t\`")"; b="$(dst "SELECT COUNT(*) FROM \`$t\`")"
  [[ "$a" == "$b" ]] && echo "ok   $t $a" || { echo "DIFF $t src=$a dst=$b"; fail=1; }
done

# Target may have extra versions from newer migrations; only source versions must be present.
missing="$(comm -23 <(src 'SELECT version FROM schema_migrations' | sort) <(dst 'SELECT version FROM schema_migrations' | sort))"
[[ -z "$missing" ]] || { echo "Missing migrations in target: $missing"; fail=1; }

docker compose exec -T rails rails runner 'puts "tables=#{ActiveRecord::Base.connection.tables.size} users=#{User.count}"'
exit $fail
