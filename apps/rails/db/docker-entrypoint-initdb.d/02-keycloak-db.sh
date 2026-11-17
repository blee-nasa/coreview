#!/bin/sh

keycloak_db_user=$(printf '%s' "$MARIADB_USER" | sed "s/'/''/g")
MYSQL_PWD="$MARIADB_ROOT_PASSWORD" mariadb --protocol=socket -uroot <<SQL
SET SESSION sql_mode = 'NO_BACKSLASH_ESCAPES';
CREATE DATABASE IF NOT EXISTS \`keycloak\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON \`keycloak\`.* TO '$keycloak_db_user'@'%';
SQL