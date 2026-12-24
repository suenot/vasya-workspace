#!/bin/bash
# Installs the local always-on VasyaApp web version. Loopback only (127.0.0.1:8790 API, :8791 UI).
# Re-run after a release to update the binary and the UI. Secrets are generated once and never printed.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../.." && pwd)"
H="$HOME/.vasya-web"
mkdir -p "$H/bin" "$H/data" "$H/logs" "$H/wa-personal" "$H/linkedin" "$H/x" "$H/instagram" "$H/pinterest" "$H/tiktok" "$H/threads" "$H/facebook" "$H/youtube" "$HOME/Library/LaunchAgents"
chmod 700 "$H" "$H/data" "$H/wa-personal" "$H/linkedin" "$H/x" "$H/instagram" "$H/pinterest" "$H/tiktok" "$H/threads" "$H/facebook" "$H/youtube"

if [ ! -f "$H/env" ]; then
  umask 077
  { echo "SESSION_MASTER_KEY=$(openssl rand -hex 32)"; echo "VASYA_LOCAL_TOKEN=$(openssl rand -hex 24)"; } > "$H/env"
fi
# shared secret between vasya-server and the WhatsApp personal sidecar
grep -q '^VASYA_WA_PERSONAL_TOKEN=' "$H/env" || echo "VASYA_WA_PERSONAL_TOKEN=$(openssl rand -hex 24)" >> "$H/env"
# shared secrets between vasya-server and the social network services
for n in LINKEDIN X INSTAGRAM PINTEREST TIKTOK THREADS FACEBOOK YOUTUBE; do
  grep -q "^VASYA_${n}_TOKEN=" "$H/env" || echo "VASYA_${n}_TOKEN=$(openssl rand -hex 24)" >> "$H/env"
done
chmod 600 "$H/env"
# Telegram api_id/api_hash: reuse the desktop app's .env without reading it into any log
if [ -f "$WS/vasyaapp/.env" ]; then
  umask 077
  grep -E '^(TELEGRAM_API_ID|TELEGRAM_API_HASH)=' "$WS/vasyaapp/.env" > "$H/telegram.env" || true
  chmod 600 "$H/telegram.env"
fi

# build the server from the pinned engine, so a stale binary is never installed
( cd "$WS/vasya-engine" && cargo build --release -p vasya-server )
cp "$WS/vasya-engine/target/release/vasya-server" "$H/bin/vasya-server.new" && mv "$H/bin/vasya-server.new" "$H/bin/vasya-server"
WA="$WS/vasya-engine/sidecars/whatsapp-personal/target/release/vasya-whatsapp-personal"
[ -x "$WA" ] && cp "$WA" "$H/bin/vasya-whatsapp-personal.new" && mv "$H/bin/vasya-whatsapp-personal.new" "$H/bin/vasya-whatsapp-personal"
cp "$HERE/serve-web.ts" "$HERE/run-server.sh" "$HERE/run-web.sh" "$HERE/run-wa.sh" "$HERE/run-automation.sh" "$H/bin/"
chmod +x "$H/bin/run-server.sh" "$H/bin/run-web.sh" "$H/bin/run-wa.sh" "$H/bin/run-automation.sh"
rm -f "$H/bin/run-linkedin.sh" # its name before 0.49.0

# https://vasyapp.local: the page under its own name, which Chrome can install as an app
NAME="${VASYA_LOCAL_NAME:-$(cat "$H/tls/name" 2>/dev/null || echo vasyapp.local)}"
[[ "$NAME" =~ ^[a-z0-9-]+\.local$ ]] || { echo "VASYA_LOCAL_NAME must look like vasyapp.local" >&2; exit 1; }
cp "$HERE/local-name.py" "$HERE/run-name.sh" "$HERE/local-cert.sh" "$H/bin/"
bash "$HERE/local-cert.sh" "$NAME" --no-trust

# social network services (optional, need uv): pinned releases, each in its own environment
AUTOMATION_AGENTS=()
if command -v uv >/dev/null; then
  for p in linkedin@v0.2.2 x@v0.2.3 instagram@v0.3.3 pinterest@v0.4.3 tiktok@v0.3.2 threads@v1.1.1 facebook@v1.2.1 youtube@v0.3.1; do
    n="${p%@*}"
    UV_TOOL_DIR="$H/tools" UV_TOOL_BIN_DIR="$H/bin" uv tool install --quiet --force --python 3.13 "git+https://github.com/suenot/$n-automation@${p#*@}"
    AUTOMATION_AGENTS+=("com.suenot.vasya-$n")
  done
else
  echo "uv not found: LinkedIn, X, Instagram, Pinterest, TikTok, Threads, Facebook and YouTube are left out (https://docs.astral.sh/uv/)"
fi

( cd "$WS/vasyaapp" && bun install --frozen-lockfile && VITE_VASYA_API_URL=http://127.0.0.1:8790 bun run build )
rm -rf "$H/www.new" && cp -R "$WS/vasyaapp/dist" "$H/www.new" && rm -rf "$H/www" && mv "$H/www.new" "$H/www"

# MCP server for Claude Code and other MCP clients: its dist/ and node_modules/ are not in git
( cd "$WS/vasyaapp/src-tauri/vasya-mcp" && npm ci --no-audit --no-fund && npm run build )

# vasya-agent (agent dock host): a copy of the pinned checkout, so editing the workspace never changes the running service
mkdir -p "$H/agent.new" && rm -rf "$H/agent.new"
rsync -a --exclude .git --exclude node_modules "$WS/vasya-agent/" "$H/agent.new/"
( cd "$H/agent.new" && bun install --frozen-lockfile --production )
rm -rf "$H/agent" && mv "$H/agent.new" "$H/agent"
sed "s#__WS__#$WS#g" "$HERE/run-agent.sh" > "$H/bin/run-agent.sh" && chmod +x "$H/bin/run-agent.sh"

for l in com.suenot.vasya-wa-personal ${AUTOMATION_AGENTS[@]+"${AUTOMATION_AGENTS[@]}"} com.suenot.vasya-server com.suenot.vasya-web com.suenot.vasya-name com.suenot.vasya-agent; do
  PLIST="$HERE/$l.plist"
  [ -f "$PLIST" ] || PLIST="$HERE/com.suenot.vasya-automation.plist"
  sed -e "s#__HOME__#$HOME#g" -e "s#__NETWORK__#${l#com.suenot.vasya-}#g" "$PLIST" > "$HOME/Library/LaunchAgents/$l.plist"
  launchctl bootout "gui/$(id -u)/$l" 2>/dev/null || true
  # bootout is asynchronous: retry bootstrap until the old instance is really gone
  for i in 1 2 3 4 5 6; do
    sleep 2
    launchctl bootstrap "gui/$(id -u)" "$HOME/Library/LaunchAgents/$l.plist" 2>/dev/null && break
    [ "$i" = 6 ] && { echo "bootstrap failed for $l" >&2; exit 1; }
  done
  # bootstrap already starts the job (RunAtLoad); "-k" here would kill that instance and race its successor for the port
  launchctl kickstart "gui/$(id -u)/$l" 2>/dev/null || true
done
echo "UI: http://127.0.0.1:8791  API: http://127.0.0.1:8790  agent: http://127.0.0.1:8792  token: grep VASYA_LOCAL_TOKEN $H/env"
# last, because macOS asks for a password here; without it the 127.0.0.1 address still works
CERT="$(cksum < "$H/tls/cert.pem")"
bash "$HERE/local-cert.sh" "$NAME" || echo "The certificate is not trusted yet. The Install button in the app asks again."
# the web server reads a renewed certificate at start only
if [ "$CERT" != "$(cksum < "$H/tls/cert.pem")" ]; then launchctl kickstart -k "gui/$(id -u)/com.suenot.vasya-web"; sleep 2; fi
echo "App: http://$NAME (in Chrome: the Install button at the bottom left)"
open "http://127.0.0.1:8791/open" || true
