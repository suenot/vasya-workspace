# Local always-on web version

VasyaApp web UI, vasya-server and vasya-agent as launchd agents, loopback only.

- UI: http://127.0.0.1:8791 (static, Bun)
- API: http://127.0.0.1:8790 (vasya-server, embedded auth)
- Agent dock host: http://127.0.0.1:8792 (vasya-agent, com.suenot.vasya-agent). It runs your own Claude Code or Codex for the dock (the `>_` button or Ctrl+\`). It needs the CLI installed and signed in; on the first run Claude Code asks once to trust `~/.vasya-agent/work`.
- State: ~/.vasya-web (env with generated keys, data/, logs/), all mode 600/700.
- Install or update after a release: `bash deploy/local/install.sh` (builds vasya-server from the pinned vasya-engine, the UI and vasya-mcp, then restarts the agents).
- First open: the page connects to the API by itself (`run-web.sh` gives `serve-web.ts` only `VASYA_LOCAL_TOKEN`, which it hands to this page at `GET /local-config`: same-origin requests with the loopback host only, no CORS). The API still requires the token, so other sites in the browser cannot call it. Then sign in to Telegram inside the page.
- WhatsApp personal number: a third agent (com.suenot.vasya-wa-personal, 127.0.0.1:8788) runs the unofficial sidecar; build it first with `cargo build --release` in vasya-engine/sidecars/whatsapp-personal. Linking a number can get it banned.
- Stop: `launchctl bootout gui/$(id -u)/com.suenot.vasya-web` and the same for `com.suenot.vasya-server` and `com.suenot.vasya-agent`.
- Nothing listens on other interfaces: check with `lsof -nP -iTCP -sTCP:LISTEN | grep -E '879[012]'`.
