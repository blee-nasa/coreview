#!/bin/bash
set -e

rm -f tmp/server.pid
# rails db:reset

exec "$@"
