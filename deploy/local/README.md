# Local always-on web version

VasyaApp web UI plus vasya-server as two launchd agents, loopback only.

- UI: http://127.0.0.1:8791 (static, Bun)
- API: http://127.0.0.1:8790 (vasya-server, embedded auth)
- State: ~/.vasya-web (env with generated keys, data/, logs/), all mode 600/700.
- Install or update after a release: `bash deploy/local/install.sh` (builds vasya-server from the pinned vasya-engine, the UI and vasya-mcp, then restarts the agents).
- First open: the connect form is pre-filled with the API URL; paste the token from `grep VASYA_LOCAL_TOKEN ~/.vasya-web/env`. Then sign in to Telegram inside the page.
- WhatsApp personal number: a third agent (com.suenot.vasya-wa-personal, 127.0.0.1:8788) runs the unofficial sidecar; build it first with `cargo build --release` in vasya-engine/sidecars/whatsapp-personal. Linking a number can get it banned.
- Stop: `launchctl bootout gui/$(id -u)/com.suenot.vasya-web` and the same for `com.suenot.vasya-server`.
- Nothing listens on other interfaces: check with `lsof -nP -iTCP -sTCP:LISTEN | grep -E '879[01]'`.
