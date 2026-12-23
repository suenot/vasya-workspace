# Email in Vasya

Email is a provider like WhatsApp and Discord (see [provider-modules.md](provider-modules.md)). A mailbox is added in one of three ways; after that chats, history and sending are the same. The first way works everywhere. The other two came in vasya-engine 0.20.0 and vasyaapp 1.22.0, need vasya-server with `AUTH_MODE=embedded` (the local web version) or the desktop app, and show in Settings > Accounts > Add account > Email only when the engine can offer them.

| Way | What you need | Who keeps the sign-in |
| --- | --- | --- |
| Password | IMAP and SMTP with TLS; an app password for Gmail, iCloud and Yahoo | Vasya, encrypted |
| Apple Mail | the mailbox set up in Mail on the Mac where Vasya runs | Mail; Vasya stores the address and the account id |
| Sign in with Google | your own Google OAuth client | Vasya keeps the refresh token, encrypted |

## Apple Mail

1. VasyaApp: Settings > Accounts > Add account > Email > Show mailboxes.
2. macOS asks whether Vasya may control Mail. Allow it. A refusal is changed in System Settings > Privacy & Security > Automation.
3. Press Add next to a mailbox.

Good to know:

- Mail has to run; macOS opens it when needed. Reading does not mark letters as read.
- A sent letter goes into Mail's own queue and leaves up to about a minute later.
- An account without an outgoing server in Mail can read but not send, and says so.
- The binaries are not signed with a developer certificate, so macOS can ask again after an update.

## Sign in with Google

You need your own OAuth client once; the steps are in the [vasya-engine README](https://github.com/suenot/vasya-engine#email) (Gmail API, consent screen with the scope `https://mail.google.com/`, client of type "Desktop app"). Two things to know before you start: while the Google app is in "Testing", Google ends every sign-in after 7 days, so publish it; an app Google has not verified shows a warning page, which is expected for your own client.

For the local web version put the client into `~/.vasya-web/env` (mode 600, not in git) and restart the server:

```
VASYA_GOOGLE_CLIENT_ID=<client id>
VASYA_GOOGLE_CLIENT_SECRET=<client secret>
```

```bash
launchctl kickstart -k gui/$(id -u)/com.suenot.vasya-server
```

Then Settings > Accounts > Add account > Email > Sign in with Google. The page opens in the browser, which has to run on the same computer as the server: Google sends it back to `127.0.0.1`.

## API

Human session only (agent keys get 403): `GET /api/v1/email/options`, `GET` and `POST /api/v1/email/accounts`, `GET` and `POST /api/v1/email/mail-app/accounts`, `POST /api/v1/email/google/sign-in`, `GET /api/v1/email/google/sign-in/{id}`. Chats, history and sending use the generic routes `/api/v1/providers/email/accounts/{acc}/chats[/{chat}/messages]` and the MCP provider tools, with agent key scopes.

## What was checked

- Apple Mail: listing, reading and sending against a real Mail on macOS through vasya-server. The permission question of the packaged desktop app was not checked by hand.
- Google: the whole sign-in and IMAP/SMTP against a stand-in, not yet with a live account.
