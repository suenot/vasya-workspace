# LinkedIn in Vasya

LinkedIn is a provider like email and WhatsApp (see [provider-modules.md](provider-modules.md)). It shows the messages of your own personal account. LinkedIn has no official API for them, so the separate service [linkedin-automation](https://github.com/suenot/linkedin-automation) drives LinkedIn's own page in a browser. Shipped in vasya-engine 0.19.0 and vasyaapp 1.21.0.

**Risk.** LinkedIn's User Agreement forbids automated access. LinkedIn may end the session, ask for a verification or restrict the account. Use it for your own account at a human pace; the service allows 40 sends a day per account.

## Add an account

1. Run the web version with `deploy/local/install.sh`; with [uv](https://docs.astral.sh/uv/) installed it also starts the LinkedIn service.
2. VasyaApp: Settings > Accounts > Add account > LinkedIn > Sign in.
3. A LinkedIn window opens on the computer where the server runs. Sign in there. The password goes only to LinkedIn's page; the window closes by itself and the account appears in the rail.

When LinkedIn ends the session the row in Settings says so and offers "Sign in again".

## Another server

Set on vasya-server (`AUTH_MODE=embedded` only): `VASYA_LINKEDIN_URL` (a loopback http address) and `VASYA_LINKEDIN_TOKEN` (at least 24 characters, the same value as the service's `LINKEDIN_AUTOMATION_TOKEN`). The sign-in window needs a screen on that computer. The engine built into the desktop app does not offer LinkedIn.

## API

Human session only (agent keys get 403): `GET` and `POST /api/v1/linkedin/accounts`, `POST /api/v1/linkedin/accounts/{acc}/login`, `DELETE /api/v1/linkedin/accounts/{acc}`.

Chats, history and sending use the generic routes `/api/v1/providers/linkedin/accounts/{acc}/chats[/{chat}/messages]` and the MCP provider tools, with agent key scopes. `offset` of the history is the id of the oldest message already shown. Live messages arrive on `/events` as `linkedin:new-message`. When LinkedIn does not confirm a send, the answer is 502 and says the message may have been sent: look at the conversation before sending again.

## Limits

- Text messages in existing conversations. Attachments are listed by name, not downloaded or sent.
- The chat list holds the latest 100 conversations.
- Reading was checked against LinkedIn itself; sending and the whole chain through Vasya were so far checked only against invented conversations.
