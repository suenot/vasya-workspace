#!/bin/bash
# Runs vasya-agent (the host of the VasyaApp agent dock) on loopback only. It keeps no secrets of its own:
# the owner token comes with each browser request, and each dock session gets its own short-lived agent key.
set -euo pipefail
HOME_DIR="$HOME/.vasya-web"
BUN=""
for b in "$HOME/.local/bin/bun" "$HOME/.bun/bin/bun" /opt/homebrew/bin/bun /usr/local/bin/bun; do
  [ -x "$b" ] && { BUN="$b"; break; }
done
[ -n "$BUN" ] || { echo "bun not found" >&2; exit 1; }
export VASYA_AGENT_PORT=8792
export VASYA_AGENT_ORIGINS=http://127.0.0.1:8791,http://localhost:8791
export VASYA_API_URL=http://127.0.0.1:8790
export VASYA_MCP_ENTRY="__WS__/vasyaapp/src-tauri/vasya-mcp/dist/index.js"
exec "$BUN" "$HOME_DIR/agent/src/main.ts"
