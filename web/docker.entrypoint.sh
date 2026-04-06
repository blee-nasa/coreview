#!/bin/bash
set -e

rm -f tmp/server.pid
rails db:create
rails db:environment:set RAILS_ENV=$RAILS_ENV
RAILS_ENV=test rails db:create db:schema:load

exec "$@"
