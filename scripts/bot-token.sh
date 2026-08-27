#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BOT="${1:-coreview-bot}"
APP_ID="$(grep -A1 "\"$BOT\"" "$ROOT/.agents/roster.json" | grep -oE "[0-9]+")"
KEY="$(ls "$ROOT"/.secrets/"$BOT".*.private-key.pem | tail -1)"

b64() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
NOW="$(date +%s)"
HEADER="$(printf '{"alg":"RS256","typ":"JWT"}' | b64)"
PAYLOAD="$(printf '{"iat":%d,"exp":%d,"iss":"%s"}' "$((NOW - 60))" "$((NOW + 540))" "$APP_ID" | b64)"
SIG="$(printf '%s.%s' "$HEADER" "$PAYLOAD" | openssl dgst -sha256 -sign "$KEY" | b64)"
JWT="$HEADER.$PAYLOAD.$SIG"

api() { curl -sS -H "Authorization: Bearer $JWT" -H "Accept: application/vnd.github+json" "$@"; }
REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
INSTALL_ID="$(api "https://api.github.com/repos/$REPO/installation" | grep -oE '"id": *[0-9]+' | head -1 | grep -oE '[0-9]+')"
api -X POST "https://api.github.com/app/installations/$INSTALL_ID/access_tokens" | grep -oE '"token": *"[^"]+"' | cut -d'"' -f4
