#!/bin/bash
set -euo pipefail
HOME_DIR="$HOME/.vasya-web"
# Only the API token goes to the web server (for GET /local-config), not the rest of the env file.
VASYA_LOCAL_TOKEN="$( . "$HOME_DIR/env" >/dev/null 2>&1; printf %s "${VASYA_LOCAL_TOKEN:-}")"
export VASYA_LOCAL_TOKEN
exec "$HOME/.local/bin/bun" "$HOME_DIR/bin/serve-web.ts" "$HOME_DIR/www" 8791
