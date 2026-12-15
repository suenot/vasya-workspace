#!/bin/bash
set -euo pipefail
HOME_DIR="$HOME/.vasya-web"
exec "$HOME/.local/bin/bun" "$HOME_DIR/bin/serve-web.ts" "$HOME_DIR/www" 8791
