#!/usr/bin/env bash
# Drops and recreates the target DB, then loads a dump. Requires --yes or CONFIRM=1.
set -euo pipefail
cd "$(dirname "$0")/.."

DUMP="apps/rails/db/dumps/latest.sql.gz"
for a in "$@"; do
  case "$a" in --yes) CONFIRM=1 ;; *) DUMP="$a" ;; esac
done
[[ "${CONFIRM:-}" == 1 ]] || { echo "Refusing: this drops the target DB. Pass --yes or CONFIRM=1." >&2; exit 1; }
[[ -f "$DUMP" ]] || { echo "Dump not found: $DUMP" >&2; exit 1; }

# .env is compose-style (unquoted spaces), so don't source it
envval() { sed -nE "s/^$1=(.*)$/\1/p" .env | head -1; }
DB_PASS="${DB_PASS:-$(envval DB_PASS)}"
DB_NAME="${DB_NAME:-$(envval DB_NAME)}"; DB_NAME="${DB_NAME:-coreview_dev}"
DB_USER="${DB_USER:-$(envval DB_USER)}"; DB_USER="${DB_USER:-user}"
[[ "$DB_NAME" =~ ^[A-Za-z0-9_]+$ && "$DB_USER" =~ ^[A-Za-z0-9_]+$ ]] || { echo "Bad DB_NAME/DB_USER" >&2; exit 1; }

docker compose up -d mariadb
until [[ "$(docker inspect -f '{{.State.Health.Status}}' "$(docker compose ps -q mariadb)")" == healthy ]]; do sleep 2; done

SQL() { docker compose exec -T -e MYSQL_PWD="$DB_PASS" mariadb mariadb -uroot "$@"; }

SQL -e "DROP DATABASE IF EXISTS \`$DB_NAME\`; CREATE DATABASE \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; GRANT ALL ON \`$DB_NAME\`.* TO '$DB_USER'@'%'; FLUSH PRIVILEGES;"
{ echo "SET foreign_key_checks=0; SET unique_checks=0;"; gunzip -c "$DUMP"; echo "SET foreign_key_checks=1; SET unique_checks=1;"; } | SQL "$DB_NAME"

docker compose exec -T rails rails db:migrate
SQL "$DB_NAME" -e "SELECT COUNT(*) AS schema_migrations FROM schema_migrations; SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema='$DB_NAME' ORDER BY 1;"
