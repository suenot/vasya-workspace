# LinkedIn, X and Instagram in Vasya

LinkedIn, X and Instagram are providers like email and WhatsApp (see [provider-modules.md](provider-modules.md)). They show the direct messages of your own personal account. None of these networks gives a personal account an official way to do that from another program, so a separate service per network drives the network's own page in a browser.

| | LinkedIn | X | Instagram |
|---|---|---|---|
| Service | [linkedin-automation](https://github.com/suenot/linkedin-automation) | [x-automation](https://github.com/suenot/x-automation) | [instagram-automation](https://github.com/suenot/instagram-automation) |
| Local port | 8794 | 8797 | 8799 |
| Sign-in needs | Your LinkedIn password | Your X password and your chat PIN | Your Instagram password |
| Opening a chat in Vasya | | Marks it as read on X | Leaves it unread on Instagram |
| Longest message | 8000 characters | 8000 characters | 1000 characters |

The services are built on [inbox-automation](https://github.com/suenot/inbox-automation) and answer the same API, so vasya-server reaches them with one client (crate `vasya-channel-automation`) and the app shows them with one set of screens.

**Risk.** LinkedIn's User Agreement and the rules of X and Instagram forbid automated access outside their official APIs. The network may end the session, ask for a verification or restrict the account. Use it for your own account at a human pace; each service allows 40 sends a day per account.

## Add an account

1. Run the web version with `deploy/local/install.sh`; with [uv](https://docs.astral.sh/uv/) installed it also starts the three services.
2. VasyaApp: Settings > Accounts > Add account > LinkedIn, X or Instagram > Sign in.
3. The network's window opens on the computer where the server runs. Sign in there. The password goes only to the network's page; the window closes by itself and the account appears in the rail.

X encrypts its chats. In the same window it asks for your chat PIN, or offers to create one; without the PIN this browser cannot read the messages. The PIN goes only to X's page too.

When the network ends the session, the row in Settings says so and offers "Sign in again".

## Another server

vasya-server needs `AUTH_MODE=embedded` and two variables per network: `VASYA_LINKEDIN_URL` and `VASYA_LINKEDIN_TOKEN`, `VASYA_X_URL` and `VASYA_X_TOKEN`, `VASYA_INSTAGRAM_URL` and `VASYA_INSTAGRAM_TOKEN`. The URL is a loopback http address; the token has at least 24 characters and equals the service's own `LINKEDIN_AUTOMATION_TOKEN`, `X_AUTOMATION_TOKEN` or `INSTAGRAM_AUTOMATION_TOKEN`. A network without them answers 501. The sign-in window needs a screen on that computer. The engine built into the desktop app offers none of them.

## API

`{network}` is `linkedin`, `x` or `instagram`. Human session only (agent keys get 403): `GET` and `POST /api/v1/{network}/accounts`, `POST /api/v1/{network}/accounts/{acc}/login`, `DELETE /api/v1/{network}/accounts/{acc}`.

Chats, history and sending use the generic routes `/api/v1/providers/{network}/accounts/{acc}/chats[/{chat}/messages]` and the MCP provider tools, with agent key scopes. `offset` of the history is the id of the oldest message already shown. Live messages arrive on `/events` as `linkedin:new-message`, `x:new-message` and `instagram:new-message`. When the network does not confirm a send, the answer is 502 and says the message may have been sent: look at the conversation before sending again.

## Limits

- Text messages in existing conversations. An attachment is shown by its kind with a note to view it on the network; it is not downloaded or sent.
- The chat list holds the latest 100 conversations.
- A message request has to be accepted on X or Instagram first.
- A professional Instagram account shows its Primary folder only.
- A long Instagram message takes up to about a minute to send, because the page takes it one character at a time.
- Checked so far: reading against LinkedIn itself; everything else, including the whole chain through Vasya for all three networks, against invented conversations. No live X or Instagram chat has been read or answered yet.

## Add another network

1. Its package gets a client on inbox-automation and a `serve` command.
2. vasya-engine: one row in `NETWORKS` of `vasya-channel-automation`.
3. vasyaapp: one entry in `src/transport/automationNetworks.ts`, its colours and its mark.
4. Here: a port in `deploy/local/run-automation.sh`, a URL in `run-server.sh`, a pinned release in `install.sh`, and a column in the table above.
