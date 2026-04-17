#!/bin/bash
set -e

cp /react-bundle/react-bundle.js /web/app/assets/javascripts/react-bundle.js

if ! rails runner 'exit User.any? ? 0 : 1' 2>/dev/null; then
  rails db:reset
fi
rails db:environment:set RAILS_ENV=$RAILS_ENV
if ! RAILS_ENV=test rails runner 'exit User.any? ? 0 : 1' 2>/dev/null; then
  RAILS_ENV=test rails db:reset
fi

exec "$@"
