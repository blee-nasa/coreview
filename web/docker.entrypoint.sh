#!/bin/bash
set -e

rm -f tmp/pids/server.pid
rails db:create
rails db:environment:set RAILS_ENV=$RAILS_ENV
RAILS_ENV=test rails db:drop db:create db:schema:load

exec "$@"
