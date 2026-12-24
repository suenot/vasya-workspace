# Run the VasyaApp web version on your Mac

There is no hosted VasyaApp web service. The web version runs on your own computer: the page, the API (vasya-server) and the agent dock host listen on 127.0.0.1 only, start with macOS and keep your sessions on your disk.

## Install

You need macOS, git, [Rust](https://rustup.rs) (cargo), [Bun](https://bun.sh) and Node.js with npm. To sign in to Telegram you also need your own `api_id` and `api_hash` from https://my.telegram.org (API development tools).

```bash
git clone https://github.com/suenot/vasya-workspace.git
cd vasya-workspace
# only the three public parts the web version needs; HTTPS works without a GitHub SSH key
git -c url."https://github.com/".insteadOf="git@github.com:" submodule update --init vasya-engine vasyaapp vasya-agent
```

Put your Telegram keys into `vasyaapp/.env` (the file stays on your Mac and is not in git):

```
TELEGRAM_API_ID=<your api_id>
TELEGRAM_API_HASH=<your api_hash>
```

Then build and start everything:

```bash
bash deploy/local/install.sh
```

The first build of vasya-server takes several minutes. At the end macOS asks for your password once, to trust the certificate of `https://vasyapp.local`, and the page opens in your browser. If you decline, it opens at `http://127.0.0.1:8791` and everything still works there; the Install button in the app asks again whenever you like. Later just type `vasyapp.local` in the browser: it leads to the address that works. The page connects to the API by itself; sign in to Telegram inside it.

To update after a release: `git pull`, run the same `submodule update` command again, then `bash deploy/local/install.sh`.

The installer uses launchd, so it works on macOS only. On Linux the `run-*.sh` scripts and `serve-web.ts` in this folder show what to start, but there is no installer for them yet.

## Install it as an app in Chrome

1. Open `vasyapp.local`. Used the `http://127.0.0.1:8791` address before? Open `http://127.0.0.1:8791/move` first, once: it copies pins, chat folders, favorites and mutes to the new address and takes you there. The browser keeps these per address; account folders in the left rail live on the server and are the same everywhere. Settings with the same name at the new address are replaced.
2. Click the Install button at the bottom of the left rail, or the install icon in the address bar.

Vasyapp then opens in its own window with its own Dock icon.

If the certificate is not trusted yet, the Install button says so and opens the password window of macOS. If Chrome still shows "Not Secure" after that, quit it completely (Cmd+Q) and open it again: a running Chrome can keep the old state. Without the app the same is done by `bash deploy/local/local-cert.sh vasyapp.local`.

Another name: `VASYA_LOCAL_NAME=chat.local bash deploy/local/install.sh` (lowercase letters, digits and hyphens, ending in `.local`). The installer remembers it.

## How it runs

VasyaApp web UI, vasya-server and vasya-agent as launchd agents, loopback only.

- UI: https://vasyapp.local, and the same page at http://127.0.0.1:8791 (static, Bun)
- The name (com.suenot.vasya-name, `local-name.py`): registers `vasyapp.local` with the macOS resolver for this Mac only, so it is not announced to the network, and passes port 443 to the TLS port 8795 of `serve-web.ts`; port 80 leads to `/open` of `serve-web.ts`, which goes to https when the certificate is trusted and to the 127.0.0.1 page when it is not. Both ports are bound to the loopback interface. At this address the page and the API share one origin, and the agent dock host answers on port 8796.
- The certificate (`local-cert.sh`, files in `~/.vasya-web/tls`): signed by an authority made on your Mac that is valid for this one name only, and whose key is deleted right after signing. It lasts 800 days; in its last 30 days the app shows a button that makes and trusts a new one (`install.sh` does it too). `serve-web.ts` reports the state at `GET /app-install` and runs `local-cert.sh` at `POST /app-install`, for requests of its own page only. To stop trusting it: `security remove-trusted-cert ~/.vasya-web/tls/ca.pem`.
- API: http://127.0.0.1:8790 (vasya-server, embedded auth)
- Agent dock host: http://127.0.0.1:8792 (vasya-agent, com.suenot.vasya-agent). It runs your own Claude Code or Codex for the dock (the `>_` button or Ctrl+\`). It needs the CLI installed and signed in; on the first run Claude Code asks once to trust `~/.vasya-agent/work`.
- State: ~/.vasya-web (env with generated keys, data/, logs/), all mode 600/700.
- Install or update after a release: `bash deploy/local/install.sh` (builds vasya-server from the pinned vasya-engine, the UI and vasya-mcp, then restarts the agents).
- First open: the page connects to the API by itself (`run-web.sh` gives `serve-web.ts` only `VASYA_LOCAL_TOKEN`, which it hands to this page at `GET /local-config`: same-origin requests with the loopback host only, no CORS). The API still requires the token, so other sites in the browser cannot call it. Then sign in to Telegram inside the page.
- WhatsApp personal number: a third agent (com.suenot.vasya-wa-personal, 127.0.0.1:8788) runs the unofficial sidecar; build it first with `cargo build --release` in vasya-engine/sidecars/whatsapp-personal. Linking a number can get it banned.
- LinkedIn, X, Instagram, Pinterest, TikTok, Threads, Facebook and YouTube: eight more agents, com.suenot.vasya-linkedin (127.0.0.1:8794, [linkedin-automation](https://github.com/suenot/linkedin-automation)), com.suenot.vasya-x (127.0.0.1:8797, [x-automation](https://github.com/suenot/x-automation)), com.suenot.vasya-instagram (127.0.0.1:8799, [instagram-automation](https://github.com/suenot/instagram-automation)), com.suenot.vasya-pinterest (127.0.0.1:8800, [pinterest-automation](https://github.com/suenot/pinterest-automation)), com.suenot.vasya-tiktok (127.0.0.1:8801, [tiktok-automation](https://github.com/suenot/tiktok-automation)), com.suenot.vasya-threads (127.0.0.1:8798, [threads-automation](https://github.com/suenot/threads-automation)), com.suenot.vasya-facebook (127.0.0.1:8802, [facebook-automation](https://github.com/suenot/facebook-automation)) and com.suenot.vasya-youtube (127.0.0.1:8803, [youtube-automation](https://github.com/suenot/youtube-automation)). The installer adds them when [uv](https://docs.astral.sh/uv/) is present. All start through `run-automation.sh`; browser profiles stay in `~/.vasya-web/<network>`, for example `~/.vasya-web/linkedin`. These networks can restrict an account for automated use; see [docs/automation.md](../../docs/automation.md).
- Email: mailboxes of Apple Mail and "Sign in with Google" work here; for Google add your OAuth client to `~/.vasya-web/env`. See [docs/email.md](../../docs/email.md).
- Stop: `launchctl bootout gui/$(id -u)/com.suenot.vasya-web` and the same for `com.suenot.vasya-name`, `com.suenot.vasya-server`, `com.suenot.vasya-agent`, `com.suenot.vasya-wa-personal`, `com.suenot.vasya-linkedin`, `com.suenot.vasya-x`, `com.suenot.vasya-instagram`, `com.suenot.vasya-pinterest`, `com.suenot.vasya-tiktok`, `com.suenot.vasya-threads`, `com.suenot.vasya-facebook` and `com.suenot.vasya-youtube`.
- Nothing is reachable from other computers. `lsof -nP -iTCP -sTCP:LISTEN | grep -E ':(80|443|87(88|9[0-9])|880[013]) '` shows 127.0.0.1 for every port except 80 and 443: these two show `*`, because macOS lets a normal user open them only that way, but they are bound to the loopback interface and also refuse any connection that does not come from this Mac.
- Your own extensions (vasyaapp `docs/extensions.md`) live in `~/.vasya-web/extensions`, outside the build, so `install.sh` keeps them: `index.json` and each extension's browser files are served at `/extensions/`. An extension with a loopback backend lists it in `~/.vasya-web/extensions/backends.json` (`{"<name>": "http://127.0.0.1:<port>"}`, loopback URLs only); the page reaches it at `/ext/<name>/...`. Its `.ts` and other `.json` files and dot folders are never served. `VASYA_EXTENSIONS_DIR` moves the folder.
