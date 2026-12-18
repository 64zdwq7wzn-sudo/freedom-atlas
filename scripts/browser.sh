#!/bin/sh
set -eu
if [ -z "${BASE_URL:-}" ]; then
 python3 -m http.server 4173 --bind 127.0.0.1 --directory dist >/dev/null 2>&1 &
 server=$!
 trap 'kill "$server"' EXIT
fi
node tests/browser.mjs
