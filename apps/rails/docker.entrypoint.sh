#!/bin/bash
set -e

if [ "$RAILS_ENV" = "production" ]; then
  missing=""
  for var in SECRET_KEY_BASE DB_PASS OIDC_ISSUER OIDC_CLIENT_ID OIDC_CLIENT_SECRET; do
    if [ -z "${!var}" ]; then missing="$missing $var"; fi
  done
  if [ -n "$missing" ]; then
    echo "Production mode refuses to start. Missing secrets:$missing" >&2
    exit 1
  fi
fi

cp /react-bundle/react-bundle.js /apps/rails/app/assets/javascripts/react-bundle.js

# Dev keeps a host-built SPA in the bind mount, so only fill it in when absent.
if [ ! -f /apps/rails/public/spa/spa.js ]; then
  mkdir -p /apps/rails/public/spa
  cp -r /spa-bundle/. /apps/rails/public/spa/
fi

if [ "$RAILS_ENV" = "production" ]; then
  rails assets:precompile
else
  # Precompiled assets left by a production run would shadow live ones
  rm -rf /apps/rails/public/assets
fi

rails db:create 2>/dev/null || true

VERSION=$(rails db:version 2>&1 | grep -oE '[0-9]+$' || echo "0")

if [ "$VERSION" = "0" ]; then
  # Fresh install: load schema from schema.rb
  rails db:schema:load
fi

rails db:migrate

rails db:environment:set RAILS_ENV=$RAILS_ENV

if [ "$VERSION" = "0" ] && [ "$RAILS_ENV" != "production" ]; then
  rails db:seed
fi

RAILS_ENV=test rails db:create 2>/dev/null || true
TEST_VERSION=$(RAILS_ENV=test rails db:version 2>&1 | grep -oE '[0-9]+$' || echo "0")
if [ "$TEST_VERSION" = "0" ]; then
  RAILS_ENV=test rails db:schema:load
fi
RAILS_ENV=test rails db:migrate

exec "$@"
