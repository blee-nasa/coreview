#!/bin/bash
set -e

cp /react-bundle/react-bundle.js /apps/rails/app/assets/javascripts/react-bundle.js

rails db:create 2>/dev/null || true

VERSION=$(rails db:version 2>&1 | grep -oE '[0-9]+$' || echo "0")

if [ "$VERSION" = "0" ]; then
  # Fresh install: load schema from schema.rb
  rails db:schema:load
fi

rails db:migrate

rails db:environment:set RAILS_ENV=$RAILS_ENV

if [ "$VERSION" = "0" ]; then
  rails db:seed
fi

RAILS_ENV=test rails db:create 2>/dev/null || true
TEST_VERSION=$(RAILS_ENV=test rails db:version 2>&1 | grep -oE '[0-9]+$' || echo "0")
if [ "$TEST_VERSION" = "0" ]; then
  RAILS_ENV=test rails db:schema:load
fi
RAILS_ENV=test rails db:migrate

exec "$@"
