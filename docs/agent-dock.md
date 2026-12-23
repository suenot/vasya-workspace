# Agent dock: the owner's Claude Code beside the open chat

Status: shipped 2026-12-17 in workspace 0.23.0 (vasyaapp v1.2.0, vasya-agent v0.1.0), installed by `deploy/local/install.sh` as the launchd agent `com.suenot.vasya-agent`. Reference: the reforms-crm dock (its docs core/24-terminal.md).

## What the owner gets

- A right-hand column in VasyaApp (web) with a terminal running their own Claude Code or Codex, signed in with their own subscription. Resizable (drag, arrow keys, double-click resets), opened from the tab on the right edge or with Ctrl+`, width and open state remembered.
- The agent knows what is on the screen: the account, the chat and the forum topic. "Ответь ему", "о чем этот чат" need no explanation.
- The agent can drive the app: open a chat or topic, switch the account. The app follows at once.
- The agent can draw pages in the left rail (vasya-agent 0.4.0, vasyaapp 1.16.0): dashboards, who waits for an answer, charts. A page is an HTML file the agent writes or edits; the open page changes in place at once, in the running instance, with no rebuild. See vasyaapp `docs/agent-pages.md`.
- The agent can work with Vasya without the UI: read, search and send through the existing vasya-mcp tools.
- Sending a message needs the owner's approval in the terminal (Claude Code asks for every send). Editing, forwarding and deleting are out of reach: the session key has no such scope and the tools are hidden.

## Components

```
VasyaApp (browser, :8791) ──HTTP+WS (Origin + owner token)──> vasya-agent (Bun, 127.0.0.1:8792)
   │  publishes focus, follows UI commands (SSE)                 │ PTY: claude / codex / shell
   │  shows agent pages (sandboxed frame)                        │ MCP vasya-ui (stdio): screen, open_chat, switch_account, page_*
   │                                                             │ pages/<id>.html (watched folder)
   └──HTTP──> vasya-server (:8790) <──agent key (vk_)── vasya-mcp (stdio, data tools)
```

- **vasya-agent** (new repo, Bun, TypeScript): one job, running the owner's agent CLI beside the app and carrying the screen focus and UI commands between the app and the agent. HTTP API plus an MCP server (`vasya-ui`). No database: the focus lives in memory.
- **vasya-mcp** (existing, in vasyaapp): the data tools over vasya-server, unchanged. The dock session gets its own short-lived agent key.
- **VasyaApp**: the dock (Solid, xterm.js, lazy-loaded), the focus publisher and the command follower.

## vasya-agent API

Browser routes (exact Origin from `VASYA_AGENT_ORIGINS`, loopback Host, `Authorization: Bearer <vasya session token>`, checked against vasya-server `GET /api/v1/agent-keys`, which only a human session passes; agent keys `vk_` are refused):

| Route | What it does |
|---|---|
| `GET /api/v1/status` | version, presets with `available` (CLI found), sessions |
| `POST /api/v1/terminal/ensure` | `{preset}`: the newest live session of that preset, or a new one (Claude Code resumes the last dock conversation) |
| `POST /api/v1/terminal/sessions` | `{preset: claude or codex}`: a new session (max 4) |
| `DELETE /api/v1/terminal/sessions/:id` | SIGHUP, SIGKILL after 3 s; revokes the session's agent key |
| `POST /api/v1/terminal/tickets` | a single-use ticket (30 s) for the socket |
| WS `/terminal` | first frame `{op: "auth", ticket}` within 2 s; replay of the last output, then live bytes; JSON control `resize`, `exit`; one viewer per session |
| `GET /api/v1/policy`, `PUT /api/v1/policy` | the owner's access policy `{presets: {claude, codex}, level: read or send, accountIds: list or null, ttlHours: 1 to 168 hours or null}`, kept in `~/.vasya-agent/policy.json` (600). A change that narrows the rules closes the live sessions it breaks. VasyaApp edits it in Settings > AI agents (vasyaapp 1.6.0) |
| `PUT /api/v1/focus` | the app's focus: account, provider, chat (number and provider id), topic, titles, visible |
| `GET /api/v1/ui/stream` | SSE: UI commands for the app to follow, and the page list (`pages`) on connect and after each change |
| `GET /api/v1/pages`, `GET /api/v1/pages/:id` | the agent's pages: the list, one page's HTML |

Session routes (`Authorization: Bearer <session token>`, minted per session, given only to that session's hook and MCP):

| Route | What it does |
|---|---|
| `GET /api/v1/focus` | `{state: fresh, stale or none, focus, ageSec}` |
| `POST /api/v1/ui/commands` | `{op: "open", accountId?, chatId?, providerChatId?, topicId?}` or `{op: "page", id}`; waits up to 4 s for the app's focus to match, answers `{shown}` |
| `GET /api/v1/agent/pages`, `PUT` and `DELETE /api/v1/agent/pages/:id` | the session's page tools: list (with the folder), write `{html}`, delete |

## The session

- Started through the owner's login shell (`$SHELL -l -i -c 'exec "$0" "$@"'`), so PATH and sign-ins are theirs. Working dir `~/.vasya-agent/work`, used only by the dock, so `--continue` resumes the last dock conversation.
- Claude Code flags: `--strict-mcp-config --mcp-config <session>/mcp.json` (servers `vasya` and `vasya-ui`), `--settings <session>/settings.json` (a UserPromptSubmit hook adds one `[Vasya screen]` line), `--append-system-prompt` (the dock rules), `--allowedTools` (read-only tools and the UI tools run without a prompt; send, edit, forward and delete still ask).
- Agent key per session: by default scopes `accounts:read chats:read messages:read messages:send folders:read`, no expiry, every account; the owner's policy (below) can drop `messages:send`, limit the accounts and set a TTL. Revoked when the session ends.
- Files: `~/.vasya-agent/sessions/<id>/` (700), configs 600, removed when the session is closed.
- For first client messages, use the recipient's local language and end by asking in Russian which language is convenient. Explicit preferences are kept in `~/.vasya-agent/work/client-languages.txt` (600) by international phone number. The owner reviews the exact recipient and text and replies `отправь` to confirm a send.

## Guards (threat: another web page in the owner's browser, another local user)

1. Listens on 127.0.0.1 only; Host must be loopback (DNS rebinding).
2. Exact Origin on every browser route and on the socket upgrade; CORS only for those origins.
3. The vasya session token on every browser route; agent keys refused; no state change on GET.
4. Socket tickets single-use, 30 s, in memory; never in a URL.
5. Presets only: no route takes a command or a path.
6. The session token can read the focus and post UI commands, nothing else.

## Not in this version

Desktop (Tauri) dock: needs vasya-agent as a sidecar. A plain shell preset. Codex gets the same MCP servers through `-c` overrides and the rules through `AGENTS.md`, without the prompt hook and without the tool allow list (its own approval mode applies). File drops, dictation, several tabs.

## Same-site note

The browser treats `localhost` and `127.0.0.1` as different sites, and vasya-agent refuses cross-site requests. The app calls the agent on the loopback name the page was opened on (`agentBaseUrl` in `vasyaapp/src/agent/client.ts`); both names are in the default origins. On the `https://<name>.local` address of `deploy/local` it calls port 8796 of the same name, where `serve-web.ts` checks the browser's Host and Origin and passes the request to vasya-agent.
