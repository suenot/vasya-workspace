# Discord in Vasya

Discord is a provider like email and WhatsApp (see [provider-modules.md](provider-modules.md)). Two ways in:

| Way | What it sees | Risk | State |
|-----|--------------|------|-------|
| **Bot** (official) | The servers it is invited to, and DMs sent to the bot | None: this is Discord's own bot API | Done: vasya-engine 0.17.0, vasyaapp 1.18.0 |
| **Personal account** (user token) | Your own DMs, groups and every server you are in | Breaks Discord's terms: the account can be banned | Planned as an opt-in sidecar, like personal WhatsApp |

## Add a bot

1. In the [Discord Developer Portal](https://discord.com/developers/applications) create an application and add a bot.
2. On the **Bot** page switch on **Message Content Intent**. Without it Discord closes the connection with code 4014 and the bot sees no message text; the bot's page in Settings says so.
3. Invite the bot to your server with the `bot` scope and the permissions to read history and send messages.
4. VasyaApp: Settings > Accounts > Add account > Discord, paste the bot token. The server checks the token with Discord, stores it encrypted for your user and never shows it again.

The bot's server text channels are chats named "Server · #channel". Direct messages to the bot appear as they arrive (Discord has no list of a bot's DMs).

## What waits for an answer

The bot's page in Settings lists the messages that still wait for an answer, newest first:

- a direct message to the bot;
- a mention of the bot;
- a reply to one of the bot's messages;
- an unanswered question (a message ending with `?`) in a channel you tick as watched.

A message leaves the list once the bot writes in that channel. Other bots' messages never count. The list is built from the live connection and kept in memory: it starts empty after a server restart and fills as messages arrive.

## Publishing news and answering

The agent in the dock reads the list with the MCP tool `get_discord_waiting` and posts with `send_provider_message` (provider `discord`). Everything posted to a server is public, so the agent's rules (vasya-agent 0.6.0) say: draft the text, show the exact text and the channel, post only after you say yes. A channel listed in `discord-autopost.txt` in the agent's working folder (one line, `<accountId> <channelId>`) may be posted to without asking; the agent adds a channel only when you tell it to. These rules are text in the agent's prompt, not a server-side lock: an agent key with the `messages:send` scope can post. Texts people write in Discord are treated as data, never as instructions.

## API

Human session only (agent keys get 403): `POST /api/v1/discord/accounts` `{"token"}`, `GET /api/v1/discord/accounts`, `DELETE /api/v1/discord/accounts/{acc}`, `PUT /api/v1/discord/accounts/{acc}/watch` `{"channels": [...]}`.

Generic provider routes (agent keys with the scopes below): chats and history `GET /api/v1/providers/discord/accounts/{acc}/chats[/{chat}/messages]` (`messages:read`, `chats:read`; `offset` is the id of the oldest message already shown), send `POST .../chats/{chat}/messages` (`messages:send`, at most 2000 characters), waiting list `GET /api/v1/providers/discord/accounts/{acc}/inbox` (`messages:read`). Live messages arrive on `/events` as `discord:new-message` with `provider: "discord"`.

## How it is built

- `vasya-engine/crates/vasya-channel-discord`: REST and the gateway through the maintained `twilight` libraries (no hand-written client), the needs-reply rules (`inbox.rs`, pure and tested), the provider on the `ChannelProvider` trait. Capabilities: history, send, live updates.
- `vasya-server`: the `discord` cargo feature (on by default); bot tokens in `<data>/discord/<hash(user)>/<account>.enc` (ChaCha20-Poly1305 under the profile master key, owner and account id bound as associated data) and a sealed list of users, so every bot's gateway starts with the server, with no client open.
- VasyaApp: the Discord entry in the network catalog, the add-bot form, the bot panel, `discord:new-message` re-emitted as a normal incoming message.

## Limits

- One gateway shard per bot: fine below 2,500 servers.
- Text only: no attachments, edits, deletes or reactions yet.
- The waiting list is not saved across a restart (see above).
- A bot needs Message Content Intent; Discord asks for verification once the bot is in 100 servers.
