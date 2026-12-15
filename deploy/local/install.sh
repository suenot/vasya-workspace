#!/bin/bash
# Installs the local always-on VasyaApp web version. Loopback only (127.0.0.1:8790 API, :8791 UI).
# Re-run after a release to update the binary and the UI. Secrets are generated once and never printed.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../.." && pwd)"
H="$HOME/.vasya-web"
mkdir -p "$H/bin" "$H/data" "$H/logs" "$HOME/Library/LaunchAgents"
chmod 700 "$H" "$H/data"

if [ ! -f "$H/env" ]; then
  umask 077
  { echo "SESSION_MASTER_KEY=$(openssl rand -hex 32)"; echo "VASYA_LOCAL_TOKEN=$(openssl rand -hex 24)"; } > "$H/env"
fi
chmod 600 "$H/env"
# Telegram api_id/api_hash: reuse the desktop app's .env without reading it into any log
if [ -f "$WS/vasyaapp/.env" ]; then
  umask 077
  grep -E '^(TELEGRAM_API_ID|TELEGRAM_API_HASH)=' "$WS/vasyaapp/.env" > "$H/telegram.env" || true
  chmod 600 "$H/telegram.env"
fi

cp "$WS/vasya-engine/target/release/vasya-server" "$H/bin/vasya-server.new" && mv "$H/bin/vasya-server.new" "$H/bin/vasya-server"
cp "$HERE/serve-web.ts" "$HERE/run-server.sh" "$HERE/run-web.sh" "$H/bin/"
chmod +x "$H/bin/run-server.sh" "$H/bin/run-web.sh"

( cd "$WS/vasyaapp" && VITE_VASYA_API_URL=http://127.0.0.1:8790 npm run build )
rm -rf "$H/www.new" && cp -R "$WS/vasyaapp/dist" "$H/www.new" && rm -rf "$H/www" && mv "$H/www.new" "$H/www"

for l in com.suenot.vasya-server com.suenot.vasya-web; do
  sed "s#__HOME__#$HOME#g" "$HERE/$l.plist" > "$HOME/Library/LaunchAgents/$l.plist"
  launchctl bootout "gui/$(id -u)/$l" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$HOME/Library/LaunchAgents/$l.plist"
  launchctl kickstart -k "gui/$(id -u)/$l"
done
echo "UI: http://127.0.0.1:8791  API: http://127.0.0.1:8790  token: grep VASYA_LOCAL_TOKEN $H/env"
