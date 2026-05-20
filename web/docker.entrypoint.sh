#!/bin/bash
set -e

cp /react-bundle/react-bundle.js /web/app/assets/javascripts/react-bundle.js

# Ensure databases exist (dev may already exist from MariaDB init)
rails db:create 2>/dev/null || true

# Get current schema version (0 = empty database)
VERSION=$(rails db:version 2>&1 | grep -oE '[0-9]+$' || echo "0")

if [ "$VERSION" = "0" ]; then
  # Fresh install: load schema from schema.rb
  rails db:schema:load
fi

# Apply any pending migrations
rails db:migrate

rails db:environment:set RAILS_ENV=$RAILS_ENV

# Seed if no users exist (fresh install)
if [ "$VERSION" = "0" ]; then
  rails db:seed
fi

# Prepare test database
RAILS_ENV=test rails db:create 2>/dev/null || true
TEST_VERSION=$(RAILS_ENV=test rails db:version 2>&1 | grep -oE '[0-9]+$' || echo "0")
if [ "$TEST_VERSION" = "0" ]; then
  RAILS_ENV=test rails db:schema:load
fi
RAILS_ENV=test rails db:migrate

exec "$@"
