# Changelog

Architecture changes of the Vasya workspace, newest first (Keep a Changelog, SemVer). A component's version is its submodule pointer; each release lists the versions it pins.

## [Unreleased]

## [0.56.0] - 2026-12-27

### Added
- **Posts from Vasya to X, Instagram and TikTok.** "New Post" in the app takes a text, photos or a video, asks once more, and hands the post to the service of that network, which publishes it in the network's own page. The answer comes back as a link, a reason, or "not confirmed"; the same request is never published twice. Only a person can publish: vasya-server refuses a post without `public=true`, and agent keys get 403. Networks and limits: [docs/automation.md](docs/automation.md).
- **The app for the iPhone can be built from source.** vasyaapp has a guide, [docs/ios.md](https://github.com/suenot/vasyaapp/blob/master/docs/ios.md), and the site has a ready prompt for Claude Code. Checked in the simulator, not on a real iPhone.

### Changed
- Pins vasya-engine v0.29.0 (vasya-server 0.18.0), vasyaapp v1.34.0 (vasya-mcp 0.7.1) and vasya-landing-astro v0.14.0; other pins as in 0.55.0. `install.sh` takes x-automation v0.3.0, instagram-automation v0.4.0 and tiktok-automation v0.4.0, which stand on [inbox-automation](https://github.com/suenot/inbox-automation) v0.4.0; the other five services stay on their versions. Deploy: the local instance runs them (installed 2026-12-27, previous copies kept as `vasya-server.bak-0.17.0` and `www.bak-1.32.1`; vasya-agent was not restarted), and the site is live on www.vasya.app. Posts were checked in the live pages up to the last button, without the click: nothing has been published yet.

## [0.55.1] - 2026-12-25

### Fixed
- **A chat that cannot be read no longer hides the news of other chats.** In all eight social networks, one failed read dropped the new-message events of that chat and of every chat after it. The services now repeat the read; if it fails again, only the newest message of that chat is reported.
- **LinkedIn, Instagram, Pinterest, TikTok and Threads have the same fixes as X and Facebook.** A deleted chat no longer makes an old message look new, and up to 100 chats with news are reported at one look instead of 20. In these five and in YouTube, a message that left while the journal could not be written now counts as uncertain, not as unsent.

### Changed
- All eight services stand on [inbox-automation](https://github.com/suenot/inbox-automation) v0.3.4. `install.sh` takes linkedin-automation v0.2.2, x-automation v0.2.3, instagram-automation v0.3.3, pinterest-automation v0.4.3, tiktok-automation v0.3.2, threads-automation v1.1.1, facebook-automation v1.2.1 and youtube-automation v0.3.1; submodule pins as in 0.55.0. Deploy: the local instance runs them (installed 2026-12-25; vasya-server and vasya-agent were not restarted).

## [0.55.0] - 2026-12-24

### Added
- **Facebook messages in Vasya.** The loopback service [facebook-automation](https://github.com/suenot/facebook-automation) v1.2.0 drives Messenger's own page in a browser, like the services for the other networks, and stands on the same [inbox-automation](https://github.com/suenot/inbox-automation), v0.3.3. Ordinary and encrypted chats are in one list. The sign-in window also asks for the PIN of your encrypted chats; you can go on without it, and older encrypted messages then stay without text. A chat you open in Vasya is marked as read on Facebook. `install.sh` adds the service as a launchd agent, `com.suenot.vasya-facebook` on 127.0.0.1:8802. Setup, limits and the account risk: [docs/automation.md](docs/automation.md).

### Fixed
- **An X chat that failed to load no longer stays open in the background.** X marks every new message in an open chat as read, so messages could lose their unread mark on X for up to ten minutes. `install.sh` now takes [x-automation](https://github.com/suenot/x-automation) v0.2.2.

### Changed
- Pins vasya-engine v0.28.0 (vasya-server 0.17.0), vasyaapp v1.32.1 (vasya-mcp 0.7.1) and vasya-landing-astro v0.12.0; other pins as in 0.54.1. Deploy: the local instance runs them (installed 2026-12-24, previous copies kept as `vasya-server.bak-0.16.0` and `www.bak-1.31.0`; vasya-agent was not restarted), and the site is live on www.vasya.app. Checked end to end with an invented Facebook inbox. The service also read real ordinary and encrypted chats. Nothing has been sent to a live chat yet.

## [0.54.1] - 2026-12-24

### Fixed
- **The site offers the latest downloads again.** When the GitHub API refused the site's build, the published page led to the files of v1.15.1. The version now also comes from GitHub's "latest release" page, and a build that cannot learn it stops, so the published site keeps its links.

### Changed
- Pins vasya-landing-astro v0.11.1; other pins as in 0.54.0.

## [0.54.0] - 2026-12-24

### Added
- **YouTube comments in Vasya.** The loopback service [youtube-automation](https://github.com/suenot/youtube-automation) v0.3.0 drives YouTube Studio in a browser, like the services for the other six networks, and stands on the same [inbox-automation](https://github.com/suenot/inbox-automation), v0.3.2. YouTube has no direct messages, so a comment on your channel with its replies is one chat. New comments show up within about three minutes. `install.sh` adds the service as a launchd agent, `com.suenot.vasya-youtube` on 127.0.0.1:8803. Setup, limits and the account risk: [docs/automation.md](docs/automation.md).
- **Public replies are kept apart from messages.** What you send to a YouTube chat everyone can read. The app says so in the list and in the field, and vasya-server refuses a reply that is not marked as public: 400, nothing is published. An agent has to pass `public` in `send_provider_message`.

### Changed
- Pins vasya-engine v0.27.0 (vasya-server 0.16.0), vasyaapp v1.31.0 (vasya-mcp 0.7.0) and vasya-landing-astro v0.11.0; other pins as in 0.53.0. Deploy: the local instance runs them (installed 2026-12-24, previous copies kept as `vasya-server.bak-0.15.0` and `www.bak-1.30.0`; vasya-agent was not restarted), and the site is live on www.vasya.app. Checked end to end with an invented YouTube channel. The service also read the comments of a real channel, without changing anything. No reply has been published under a real video yet.

## [0.53.0] - 2026-12-24

### Added
- **Threads direct messages in Vasya.** The loopback service [threads-automation](https://github.com/suenot/threads-automation) v1.1.0 drives Threads' own page in a browser, like the services for the other five networks, and stands on the same [inbox-automation](https://github.com/suenot/inbox-automation) v0.3.0. You sign in with a Threads or an Instagram login. A chat stays unread on Threads, also when you reply. A message holds up to 1000 characters. `install.sh` adds the service as a launchd agent, `com.suenot.vasya-threads` on 127.0.0.1:8798. Setup, limits and the account risk: [docs/automation.md](docs/automation.md).

### Fixed
- instagram-automation moves from v0.3.1 to v0.3.2: a chat whose last message is a reaction no longer breaks the chat list.

### Changed
- Pins vasya-engine v0.26.0 (vasya-server 0.15.0), vasyaapp v1.30.0 (vasya-mcp 0.6.6) and vasya-landing-astro v0.10.0; other pins as in 0.52.1. Deploy: the local instance runs them (installed 2026-12-24, previous copies kept as `vasya-server.bak-0.14.0` and `www.bak-1.29.0`; vasya-agent was not restarted), and the site is live on www.vasya.app. Checked end to end with an invented Threads inbox. The Instagram and Threads services also read real conversations, without sending anything or marking anything as read. Nothing has been sent to a live chat yet.

## [0.52.1] - 2026-12-24

### Fixed
- **An unconfirmed send is reported as unconfirmed.** LinkedIn, Instagram and Pinterest can accept a message without naming it. The service then looks it up in the conversation, and an identical message sent seconds earlier could be taken for the new one. Now only a message that was not there before the click counts; otherwise Vasya says that the outcome is unknown.
- An answer to a send that stops halfway no longer holds a LinkedIn, Instagram or Pinterest account: it is given up after 20 seconds.
- Ctrl+C during a `send` from the command line reports an unknown outcome once the message may have left, not a failure.

### Changed
- `install.sh` installs linkedin-automation v0.2.1, x-automation v0.2.1, instagram-automation v0.3.1, pinterest-automation v0.4.2 and tiktok-automation v0.3.1, all on [inbox-automation](https://github.com/suenot/inbox-automation) v0.3.0. Component pins as in 0.52.0. Deploy: the local instance runs them (installed 2026-12-24). Checked in the real browser against invented pages; nothing was sent to a network.

## [0.52.0] - 2026-12-24

### Added
- **TikTok direct messages in Vasya.** The loopback service [tiktok-automation](https://github.com/suenot/tiktok-automation) v0.3.0 drives TikTok's own page in a browser, like the services for LinkedIn, X, Instagram and Pinterest, and stands on the same [inbox-automation](https://github.com/suenot/inbox-automation) v0.1.0. Reading leaves a chat unread on TikTok until you reply. A message holds up to 6000 characters. `install.sh` adds the service as a launchd agent, `com.suenot.vasya-tiktok` on 127.0.0.1:8801. Setup, limits and the account risk: [docs/automation.md](docs/automation.md).

### Changed
- pinterest-automation moves from v0.4.0 to v0.4.1.
- Pins vasya-engine v0.25.0 (vasya-server 0.14.0), vasyaapp v1.29.0 (vasya-mcp 0.6.5) and vasya-landing-astro v0.9.0; other pins as in 0.51.0. Deploy: the local instance runs them (installed 2026-12-24, previous copies kept as `vasya-server.bak-0.13.0` and `www.bak-1.28.0`; vasya-agent was not restarted), and the site is live on www.vasya.app. Checked end to end with an invented TikTok inbox. With a real account only reading was checked, for an hour on an empty inbox: a live conversation has not been read or answered yet.

## [0.51.0] - 2026-12-24

### Added
- **Pinterest direct messages in Vasya.** The loopback service [pinterest-automation](https://github.com/suenot/pinterest-automation) v0.4.0 drives Pinterest's own page in a browser, like the services for LinkedIn, X and Instagram, and stands on the same [inbox-automation](https://github.com/suenot/inbox-automation) v0.1.0. A message holds up to 1000 characters; Pinterest may mark a chat opened in Vasya as read, which could not be checked yet. `install.sh` adds the service as a launchd agent, `com.suenot.vasya-pinterest` on 127.0.0.1:8800. Setup, limits and the account risk: [docs/automation.md](docs/automation.md).

### Changed
- Pins vasya-engine v0.24.0 (vasya-server 0.13.0), vasyaapp v1.28.0 (vasya-mcp 0.6.4) and vasya-landing-astro v0.8.0; other pins as in 0.50.0. Deploy: the local instance runs them (installed 2026-12-24, previous copies kept as `vasya-server.bak-0.12.0` and `www.bak-1.27.0`; vasya-agent was not restarted), and the site is live on www.vasya.app. Checked end to end with an invented Pinterest inbox. With a real account only the sign-in state, the empty inbox and the message field were checked: a live conversation has not been read or answered yet.

## [0.50.0] - 2026-12-24

### Added
- **Instagram direct messages in Vasya.** The loopback service [instagram-automation](https://github.com/suenot/instagram-automation) v0.3.0 drives Instagram's own page in a browser, like the services for LinkedIn and X, and stands on the same [inbox-automation](https://github.com/suenot/inbox-automation) v0.1.0. Reading leaves a chat unread on Instagram. A message holds up to 1000 characters, and the app says so before anything is sent. `install.sh` adds the service as a launchd agent, `com.suenot.vasya-instagram` on 127.0.0.1:8799. Setup, limits and the account risk: [docs/automation.md](docs/automation.md).

### Changed
- Pins vasya-engine v0.23.0 (vasya-server 0.12.0), vasyaapp v1.27.0 (vasya-mcp 0.6.3) and vasya-landing-astro v0.7.0; other pins as in 0.49.0. Deploy: the local instance runs them (installed 2026-12-24, previous copies kept as `vasya-server.bak-0.11.1` and `www.bak-1.26.0`; vasya-agent was not restarted), and the site is live on www.vasya.app. Checked end to end with an invented Instagram inbox. With a real account only the sign-in state and the message field were checked, on an empty inbox: a live conversation has not been read or answered yet.

## [0.49.0] - 2026-12-24

### Added
- **X direct messages in Vasya.** Another component outside this workspace, the loopback service [x-automation](https://github.com/suenot/x-automation) v0.2.0, drives X's own page in a browser, as [linkedin-automation](https://github.com/suenot/linkedin-automation) does for LinkedIn. X encrypts its chats, so the sign-in window also asks for the chat PIN. `install.sh` adds the service as a launchd agent, `com.suenot.vasya-x` on 127.0.0.1:8797. Setup, limits and the account risk: [docs/automation.md](docs/automation.md).

### Changed
- **One path for every network that works this way.** Both services stand on the shared package [inbox-automation](https://github.com/suenot/inbox-automation) v0.1.0 and answer the same API; vasya-server reaches them with one crate, `vasya-channel-automation`, and the app shows them with one set of screens. The next network adds a row to a table instead of a module.
- `run-automation.sh <network>` and one launchd template replace `run-linkedin.sh` and its plist, and a service now gets only its own token from `env`. linkedin-automation moves from v0.1.0 to v0.2.0.
- `docs/linkedin.md` became `docs/automation.md`; the old address leads there.
- Pins vasya-engine v0.22.1 (vasya-server 0.11.1), vasyaapp v1.26.0 (vasya-mcp 0.6.2) and vasya-landing-astro v0.6.0; other pins as in 0.48.0. Deploy: the local instance runs them (installed 2026-12-24, previous copies kept as `vasya-server.bak-0.10.0` and `www.bak-1.25.0`; vasya-agent was not restarted), and the site is live on www.vasya.app. Checked end to end with invented X and LinkedIn inboxes. A live X chat has not been read or answered yet: that needs an account with a chat PIN.

## [0.48.0] - 2026-12-23

### Added
- **Trusting the certificate and installing the app are part of the app now.** Until the certificate of `https://vasyapp.local` is trusted, Chrome shows "Not Secure" and offers no installation, and people had to find a Terminal command. The page has an Install button that opens the macOS password window and then the browser's install dialog; `serve-web.ts` answers it at `/app-install`, to its own page only. In the last 30 days of the certificate the same button renews it.

### Changed
- `http://vasyapp.local` no longer leads to a certificate warning: it opens the https address only when the certificate is trusted, otherwise the 127.0.0.1 page. The installer opens the page at the end by the same rule.
- Running `install.sh` again keeps a working certificate until its replacement is trusted.
- Pins vasyaapp v1.25.0; other pins as in 0.47.0. Deploy: the local instance runs it (installed 2026-12-23, previous copy kept as `www.bak-1.24.0`; vasya-server and vasya-agent were not restarted). Checked in Firefox (Camoufox) with a simulated install API, and the web server with a second instance on other ports; Chrome's own dialog and the password window opened from the page were not checked.

## [0.47.0] - 2026-12-23

### Changed
- **Account folders and connected Telegram accounts come from the server, not from the browser.** vasya-server keeps one rail layout (order, folders, colors) per user and announces changes, so every browser and every address of the web version shows the same rail; the browser keeps a copy only for a quick start. The first browser with folders that opens 1.24.0 uploads them.
- Pins vasya-engine v0.21.0 (vasya-server 0.10.0) and vasyaapp v1.24.0; other pins as in 0.46.0. Deploy: the local instance runs both (installed 2026-12-23, previous copies kept as `vasya-server.bak-0.9.0` and `www.bak-1.23.0`); the other agents were not restarted. Checked on a test server with two browsers, and on the local instance that a clean browser gets the connected Telegram accounts.

## [0.46.0] - 2026-12-23

### Added
- **The local web version has its own address, `https://vasyapp.local`, so Chrome can install it as an app.** The address works on that Mac only and is not announced to the network. A new launchd agent, `com.suenot.vasya-name`, holds the name and passes port 443 to `serve-web.ts`, which now also passes the API and the agent dock host through that address. `install.sh` makes the certificate on your Mac, for this one name, and macOS asks for the password once to trust it. `http://127.0.0.1:8791` keeps working. Install steps, the certificate and how to undo it: [deploy/local](deploy/local/README.md).
- `http://127.0.0.1:8791/move` copies pins, folders, favorites and mutes to the new address, because a browser keeps them per address.
- Pins vasyaapp v1.23.0; other pins as in 0.45.0. Deploy: the local instance runs it (installed 2026-12-23, previous copy kept as `www.bak-1.22.0`; vasya-server and vasya-agent were not restarted). Checked in Firefox (Camoufox); trusting the certificate and installing from Chrome need the owner's password and were not checked.

## [0.45.0] - 2026-12-23

### Added
- **Email without an app password.** Mailboxes already set up in Apple Mail are added with one button and read and sent through Mail itself, which keeps the sign-in. Gmail can also be added with "Sign in with Google" once the owner gives the server their own OAuth client. How each way works, setup and limits: [docs/email.md](docs/email.md).
- Pins vasya-engine v0.20.0 (vasya-server 0.9.0) and vasyaapp v1.22.0 (vasya-mcp 0.6.1); other pins as in 0.44.1. Deploy: the local instance runs both (installed 2026-12-23, previous copies kept as `vasya-server.bak-0.8.0` and `www.bak-1.21.0`); the other agents were not restarted. Not yet checked with a live Google account.

## [0.44.1] - 2026-12-23

### Changed
- The site names LinkedIn as the fifth channel, in beta, with the limits and the account risk (vasya-landing-astro issue 16).
- Pins vasya-landing-astro v0.5.0, live on www.vasya.app; other pins as in 0.44.0.

## [0.44.0] - 2026-12-22

### Added
- **LinkedIn is a messenger in Vasya.** A new component outside this workspace, the loopback service [linkedin-automation](https://github.com/suenot/linkedin-automation) v0.1.0, drives LinkedIn's own page in a browser; vasya-server talks to it with a shared token and offers chats, history, live messages and text replies like any other provider. How it works, the risk for the account and the limits: [docs/linkedin.md](docs/linkedin.md).
- `deploy/local`: a fifth agent `com.suenot.vasya-linkedin` on 127.0.0.1:8794, installed when `uv` is present.
- Pins vasya-engine v0.19.0 (vasya-server 0.8.0) and vasyaapp v1.21.0 (vasya-mcp 0.6.1); other pins as in 0.43.3. Deploy: the local instance runs all of them (installed 2026-12-22, previous copies kept as `vasya-server.bak-0.7.2` and `www.bak-1.20.0`). Not yet checked with a live LinkedIn account.

## [0.43.3] - 2026-12-22

### Changed
- **The dock agent takes the owner's private rules from the state folder.** Rules that name an account or a phone number live in `~/.vasya-agent/private-rules.md` and are added at session start; the public vasya-agent repository holds only general rules.
- Pins vasya-agent v0.7.0; other pins as in 0.43.2. The vasya-agent history from v0.3.0 on was rewritten, so older workspace releases pin commits that are gone from its branches: an existing clone needs `git submodule update --init vasya-agent` after the pull. Deploy: the files of 0.7.0 are installed in the local instance (previous copy kept as `agent.bak-0.6.0`); the host picks them up at its next restart.

## [0.43.2] - 2026-12-22

### Changed
- Pins vasyaapp v1.20.1 at its new commit: the vasyaapp history from v1.3.0 on was rewritten, the code is the same. An existing clone needs `git submodule update --init vasyaapp` after the pull. Workspace releases 0.24.0-0.43.1 pin the old commits. Other pins as in 0.43.1; nothing to deploy.

## [0.43.1] - 2026-12-22

### Fixed
- **Plain private messages reach the open chat at once, in every client.** Telegram pushes a private message without buttons or media in a short form, and grammers-session 0.8 filed it under a basic group with the user's id: vasya-server did not store it and live clients got a wrong `chatId`, so an agent reading a bot's chat through vasya-mcp missed the bot's plain answers. The patched library in the engine now keeps the private chat, and the live event also names the sender.
- Pins vasya-engine v0.18.2 (vasya-server 0.7.2), vasyaapp v1.20.1 and vasyaapp-native v0.11.2, both apps on engine 0.18.2; other pins as in 0.43.0. Deploy: the local instance runs vasya-server 0.7.2 (installed 2026-12-22, checked live with a bot's answers, previous binary kept as `vasya-server.bak-0.7.0`); its UI stays at 1.20.0, which has the same screens.

## [0.43.0] - 2026-12-22

### Changed
- **"Translate to ..." offers the contact's language in groups and business chats too.** The language is guessed from the country code of a phone number; the app now also reads a number written inside the chat title ("Cargo Kyiv | +380 44 000 0000"). In a one-to-one chat the header and the chat info show that number as well.
- Pins vasyaapp v1.20.0; other pins as in 0.42.1. Deploy: the local instance runs UI 1.20.0 (installed 2026-12-22, previous UI kept as `www.bak-1.18.1`).

## [0.42.1] - 2026-12-22

### Fixed
- **Accounts can be combined into a folder in the www.vasya.app demo right away.** All four started inside folders, which never nest, so dropping one onto another only reordered them. Telegram and WhatsApp now start loose. Pins vasya-landing-astro v0.4.1 (deployed by Vercel from master, checked live); other pins as in 0.42.0.

## [0.42.0] - 2026-12-22

### Added
- **An agent can go through a Telegram bot's whole dialog.** Messages from vasya-server now carry the buttons a bot attached, and the new route `POST /accounts/{acc}/chats/{chat_id}/messages/{message_id}/press` presses an inline one and returns the bot's answer. vasya-mcp gets the tool `press_button` (scope `messages:send`, 40 tools now). The button is read from Telegram at that moment, because bots replace their buttons; when the bot does not confirm in time the answer says `answered: false`, and the agent should look at the chat before it presses again.
- Pins vasya-engine v0.18.0 (vasya-server 0.7.0) and vasyaapp v1.19.0 (vasya-mcp 0.6.0); other pins as in 0.41.0. The app's screens are unchanged, and the desktop app keeps engine 0.17.0. Deploy: the local instance runs vasya-server 0.7.0 with the new vasya-mcp (installed 2026-12-22, previous binary kept as `vasya-server.bak-0.6.1`); its UI stays at 1.18.1.

## [0.41.0] - 2026-12-21

### Added
- **The demo on www.vasya.app arranges the account rail by drag and drop, as in the app.** Accounts reorder by dragging; one dropped onto another makes a folder that asks for its name; a folder takes an account dropped on it (a closed one springs open); folders move whole. Right-click (long press on touch) gives New folder, Move to, Remove from folder, Folder settings (name and eight colours), Open or Close and Ungroup; Alt+Up/Down moves the focused item. The landing copies the app's rail rules (`railLayout.ts`, tested with the app's own cases) and its drag code without Solid. The hint under the demo names the gesture. Pins vasya-landing-astro v0.4.0 (deployed by Vercel from master, checked live); other pins as in 0.40.2.

## [0.40.2] - 2026-12-21

### Fixed
- **Telegram chat pictures show in the web version.** The web UI showed letters for every Telegram chat: vasya-server lists chats without pictures and serves each one on request, and the page never asked. VasyaApp 1.18.1 loads a chat's picture when its row comes near the screen (three at a time, rows on screen first, kept for the session, dropped from the queue when the row leaves) and waits as long as a 429 asks, doubling after each failure. vasya-engine 0.17.1 (vasya-server 0.6.1) serves the picture the chat shows now, so channels and groups get theirs too; it answers 404 at once for a chat without one and 429 with `Retry-After: 5` for a chat it has not listed yet, instead of walking every dialog of the account, which tripped Telegram's FLOOD_WAIT and held up messaging. CORS exposes `Retry-After`.
- Pins vasya-engine v0.17.1 and vasyaapp v1.18.1; other pins as in 0.40.1. The desktop app is unchanged (it keeps engine 0.17.0 and saves pictures itself). Deploy: the local instance runs vasya-server 0.6.1 and UI 1.18.1 (installed 2026-12-21, previous binary and UI kept as `vasya-server.bak-0.6.0` and `www.bak-1.18.0`).

## [0.40.1] - 2026-12-21

### Changed
- **www.vasya.app shows WhatsApp as Live and adds Discord as Beta** in the Channels row, and the copy that called WhatsApp beta is updated in English and Russian. Pins vasya-landing-astro v0.3.1; other pins as in 0.40.0. Vercel deployed it from the landing repo's master.
- `docs/discord.md`: the personal Discord account (user token) is no longer planned. The bot covers the need and the token route risks a ban.

## [0.40.0] - 2026-12-20

### Added
- **Discord as a fourth messenger, through a bot.** vasya-engine gets the provider `discord` (crate `vasya-channel-discord` on the maintained `twilight` libraries): you add a bot by its token, the bot's server channels are chats, history and send use the generic provider routes, and live messages come on `/events` as `discord:new-message`. One gateway connection per bot starts with vasya-server, so the bot is tracked with no client open; the tokens are stored encrypted per user. A needs-reply list (`GET /providers/discord/accounts/{acc}/inbox`) holds the direct messages, mentions, replies and unanswered questions in watched channels that the bot has not answered yet. VasyaApp adds Discord to the account picker, an add-bot form and a bot panel (connection state, the waiting list, watched channels). vasya-mcp gets `get_discord_waiting` (39 tools).
- **The dock agent reads that list and posts news, with your yes.** Everything posted to a server is public, so vasya-agent's rules make the agent draft the text, show it with the channel and post only after you confirm; a channel in `discord-autopost.txt` may be posted to without asking. This is prompt text, not a server-side lock. See `docs/discord.md`, which also states what is not built: the personal account (user token, against Discord's terms) as an opt-in sidecar like personal WhatsApp, attachments, a waiting list that survives a restart.

### Changed
- VasyaApp's desktop app moves to vasya-engine 0.17.0 (was 0.14.4), so it carries the 0.15 and 0.16 sync, WhatsApp and phone-number fixes as well.
- Pins vasya-engine v0.17.0, vasyaapp v1.18.0 (vasya-mcp 0.5.0) and vasya-agent v0.6.0; other pins as in 0.39.0. Deploy: the local instance needs vasya-server 0.6.0 or newer for the Discord routes.

## [0.39.0] - 2026-12-20

### Changed
- **Dock session keys have no time limit by default.** vasya-agent's policy accepts `ttlHours: null` (never expires) and uses it for a fresh policy, so a long Claude Code or Codex session is not cut off when its key runs out; a policy file that holds a number keeps it. VasyaApp's Settings > AI agents gets a "No time limit" choice in the session key lifetime select, translated in all 32 locales. Pins vasya-agent v0.5.0 and vasyaapp v1.17.0; other pins as in 0.38.0.

## [0.38.0] - 2026-12-19

### Added
- **The dock agent draws pages in VasyaApp's left rail.** vasya-agent keeps HTML pages in its home folder (`pages/<id>.html`), watches it and sends the page list over the UI stream; the `vasya-ui` MCP server gets `page_write`, `page_list`, `page_delete` and `page_show`. VasyaApp shows the pages as rail items in folders beside the accounts and draws the open one in place of the chat list and chat, in a sandboxed frame, updated in place when the agent edits it. So the agent can keep a dashboard current in the running instance without a rebuild. Pins vasya-agent v0.4.0 and vasyaapp v1.16.0 (also brings the README and docs update of suenot/vasyaapp#77); other pins as in 0.37.1. `docs/agent-dock.md` describes the new routes.

## [0.37.1] - 2026-12-19

### Fixed
- **Your own extensions survive an update of the local web version.** `deploy/local/serve-web.ts` served only the built UI, so an instance that added extensions had to patch the installed copy, and the next `install.sh` overwrote it: the extensions vanished from the UI without a word. The local web server now serves `~/.vasya-web/extensions` at `/extensions/` (browser files only: no `.ts`, no `.json` but `index.json`, no dot folders) and proxies `/ext/<name>/...` to the loopback backends named in `extensions/backends.json` (loopback URLs only, loopback Host only). No folder or no file means no extensions, as before. Pins as in 0.37.0.

## [0.37.0] - 2026-12-19

### Added
- **WhatsApp chats keyed by a hidden id keep their phone number, also when the contact has a name.** The sidecar already reported the number behind each `<digits>@lid` chat, but the server used it only as a title for unnamed chats. vasya-server now stores it on the chat and returns it as `phone` in the provider chat list; VasyaApp shows it in the chat header and chat info and passes it to extensions, so a CRM extension can match the contact by phone. Pins vasya-engine v0.16.0 (vasya-server 0.5.0) and vasyaapp v1.15.3; other pins as in 0.36.1.

## [0.36.1] - 2026-12-19

### Fixed
- **The site no longer says the web version is coming soon.** It works, but there is no hosted service, so the Web card on www.vasya.app now has "Run it yourself (macOS)", which opens the guide in `deploy/local`. The badge on the card for your system is translated on the Russian page. Pins vasya-landing-astro v0.2.1; other pins as in 0.36.0.
- **`deploy/local` has an install section a newcomer can follow:** what to install, how to clone the three public submodules over HTTPS without a GitHub SSH key (two other submodules are private), where the Telegram `api_id` and `api_hash` go, the install command, the URL to open and how to update. A clean clone made this way builds vasya-server and the web UI. The workspace README links to it.

## [0.36.0] - 2026-12-19

### Changed
- **The site's demo looks and works like the 1.x app.** At desktop width the hero demo has the account rail with folders, the chat list with search and All / Contacts / Favorites tabs, the chat, and the agent column with Claude Code and Codex tabs, a "Sees" line, a terminal and a prompt. Search filters the list, and every control works with invented data: accounts, folders, tabs, sending, voice, attachments, QR, settings and bulk leave. The agent column drafts a reply you insert and send yourself. Pins vasya-landing-astro v0.2.0; other pins as in 0.35.2.

## [0.35.2] - 2026-12-19

### Fixed
- **Search results open and keep their right-click menu.** A chat found in search opens on click even when it is not in the chat list (a person without a dialog, a public channel, the chat of a found message), and global and message results have View profile, Pin, Add to Favorites, Mute and Archive again. WhatsApp search shows only local chats and contacts. Pins vasyaapp v1.15.2.
- **The chat list syncs in full after an account was logged out and added back.** The change feed reset any cursor below that account's purge, so a fresh client restarted after its first page forever and saw only 500 chats. The purge is now part of the cursor epoch. Pins vasya-engine v0.15.1 (vasya-server 0.4.1); other pins as in 0.35.1.

## [0.35.1] - 2026-12-19

### Fixed
- **www.vasya.app offers VasyaApp v1.15.1.** The release is published, so the version badge and download buttons show 1.15.1 instead of 0.8.0. The version the site falls back to when the GitHub API does not answer at build time is v1.15.1 too. Pins vasya-landing-astro v0.1.1; other pins as in 0.35.0.

## [0.35.0] - 2026-12-19

### Changed
- **The site describes the 1.x app.** www.vasya.app has a new headline ("All your messengers in one quiet window"), feature cards and OG image; the hero demo is the account rail with a Work folder, and each account opens its own chat list. Release, changelog and source links point to the vasyaapp repository. Two promises the downloads do not keep (favorites-only notifications, local Whisper by default) are gone, and the privacy and terms pages match. Pins vasya-landing-astro v0.1.0; other pins as in 0.34.1.

## [0.34.1] - 2026-12-19

### Fixed
- **VasyaApp fits the window at any interface scale.** At 125% the right edge (agent tab) and the bottom of the rail (QR and settings) were cut off. Spellcheck is off again in the message box, search and settings fields, and photos in the viewers can no longer be dragged out. Pins vasyaapp v1.15.1; other pins as in 0.34.0.

## [0.34.0] - 2026-12-19

### Changed
- **Adding an account in VasyaApp no longer leaves the app.** The plus in the rail opens a small menu (Telegram, WhatsApp, Email); Telegram sign-in is a dialog over the chats, WhatsApp and Email open their form in Settings. Folders show their names in the rail, and a new folder asks for one at once. Pins vasyaapp v1.15.0; other pins as in 0.33.0.

## [0.33.0] - 2026-12-19

### Added
- **WhatsApp QR code in VasyaApp.** "My QR code" on a WhatsApp account shows a QR of `https://wa.me/<number>` that opens a WhatsApp chat with the owner; before, it asked for a Telegram username. The engine now reports a linked account's own number in the pairing state (`phone`, while connected). Pins vasya-engine v0.15.0 (vasya-server 0.4.0, vasya-whatsapp-personal 0.7.0) and vasyaapp v1.14.0; other pins as in 0.32.0.

## [0.32.0] - 2026-12-19

### Added
- **Account folders in VasyaApp.** Accounts in the left rail can be grouped into folders, like apps on a phone home screen: drop one account onto another. A closed folder is one tile with small avatars, and it opens downward in the same column. Accounts and folders reorder by drag and drop, and folders get a name and a color. The layout is stored per device. Pins vasyaapp v1.13.0; other pins as in 0.31.0.

## [0.31.0] - 2026-12-19

### Changed
- **VasyaApp looks and works like Telegram.** Accounts sit in a narrow icon rail on the left with folders, the QR code and Settings; the chat list header is a search field. Chat info opens beside the chat from the chat name and can be resized like the sidebar. The info panel shows each fact once, in cards that extensions can reuse. All text fields share one style. Pins vasyaapp v1.12.0; other pins as in 0.30.0.

## [0.30.0] - 2026-12-18

### Added
- **Extensions for VasyaApp.** The client loads optional extensions from the instance (`/extensions/index.json`): slots in the chat info panel, a collapsible banner under the chat header, and chat names (a label for a chat from the extension's own data). The owner's instance uses it for a partner card from the owner's own partner base; the extension and its loopback backend live in the instance, not in these repos. Pins vasyaapp v1.11.0 (phone number shown with a right-click copy / hide menu in 1.8.x, extension host 1.9.0, banner slot 1.10.0, chat names 1.11.0).
- **Phone numbers for hidden-id WhatsApp chats.** The personal WhatsApp sidecar learns the number behind a hidden id and the engine titles such chats "+<digits>" while they have no name. Pins vasya-engine v0.14.7 (vasya-server 0.3.6, vasya-whatsapp-personal 0.6.4).

### Changed
- Pins vasya-agent v0.3.2 (the dock loads the owner's own MCP servers and knows where the code and the instance live).

## [0.29.0] - 2026-12-18

### Added
- "View profile" in the right-click menu of a chat in VasyaApp. Pins vasyaapp v1.7.0; other pins as in 0.28.0.

## [0.28.0] - 2026-12-18

### Added
- **Owner control over the agent dock.** Settings > AI agents in VasyaApp: Claude Code and Codex on or off, read only or read and send, all accounts or a chosen few, the session key lifetime, and the list of active agent keys with revoke and a permanent key that is shown once. vasya-agent keeps the policy in `~/.vasya-agent/policy.json` and gives every new session a key that matches it. Pins vasya-agent v0.3.0 and vasyaapp v1.6.0; other pins as in 0.27.1.

## [0.27.1] - 2026-12-18

### Fixed
- vasyaapp 1.5.0 could not be built (`src-tauri/Cargo.lock` was left at 1.4.0 and the version check stopped the build). Pins vasyaapp v1.5.1; other pins as in 0.27.0.

## [0.27.0] - 2026-12-18

### Added
- Delete messages in personal WhatsApp chats: your own messages are revoked for everyone, others' are removed only from the local history. Pins vasya-engine v0.14.6 (vasya-server 0.3.5, vasya-whatsapp-personal 0.6.3) and vasyaapp v1.5.0.

## [0.26.0] - 2026-12-18

### Changed
- The local web UI signs in by itself: `serve-web.ts` hands the API address and token to its own page (`GET /local-config`, same origin and loopback host only), and `run-web.sh` gives it only `VASYA_LOCAL_TOKEN` from the env file. The API keeps its token. Pins vasyaapp v1.4.0.

## [0.25.1] - 2026-12-18

### Fixed
- Pictures and files reach WhatsApp groups again: the personal WhatsApp sidecar pins whatsapp-rust main until the upstream 0.8.1 release with the group-send 400 fix. Pins vasya-engine v0.14.5 (vasya-whatsapp-personal 0.6.2).

## [0.25.0] - 2026-12-17

### Added
- The dock uses the recipient's local language for first client messages and remembers stated language preferences by phone number. It shows the recipient and text and waits for `отправь` before sending. Pins vasya-agent v0.2.0.

## [0.24.0] - 2026-12-17

### Added
- **Translate on request.** VasyaApp 1.3.0: right-click a message to translate it into the app language, English or the contact's language (guessed from the phone's country code); hold Enter or the send button for 1.5 s to send as typed or translated into one of the three. It uses the translation provider already in the server (Settings → Translation; Anthropic with the owner's own key, encrypted on the server, never in a build or a repository). Pins vasyaapp v1.3.0.

### Changed
- The agent dock opens from a tab on the right edge of the window instead of a sidebar button; `docs/agent-dock.md` and the vasya-agent README say so. Pins vasya-agent at the docs commit after v0.1.0.

Other pins as in 0.23.0: vasya-engine v0.14.4, vasyaapp-native v0.11.1.

## [0.23.0] - 2026-12-17

### Added
- **Agent dock.** VasyaApp (web) gets a resizable right-hand panel with the owner's own Claude Code or Codex in a terminal. The agent sees the open account, chat and forum topic, can open a chat or switch the account in the window, and reads chats through the vasya MCP tools; a send asks the owner first. Design and API: `docs/agent-dock.md`. Pins vasyaapp v1.2.0.
- **New component vasya-agent** (Bun, loopback 127.0.0.1:8792): hosts the dock's terminal sessions, carries the screen focus and UI commands between the page and the agent, serves the `vasya-ui` MCP server and gives each session its own short-lived agent key. Pins vasya-agent v0.1.0.
- The local install runs it as the third launchd agent `com.suenot.vasya-agent` (from a copy of the pinned checkout in `~/.vasya-web/agent`, with vasya-mcp from the pinned vasyaapp).

Other pins as in 0.22.0: vasya-engine v0.14.4, vasyaapp-native v0.11.1.

## [0.22.0] - 2026-12-17

### Added
- The web app's address follows the open account, chat and forum topic: `/a/<account>/c/<chat>/t/<topic>` with opaque account ids. Reload, back and forward, and a copied link land in the same chat; the web host must serve `index.html` for these paths (the local install already does). On the desktop, a notification from another account now opens its chat instead of closing it on the account switch. Pins vasyaapp v1.1.0. Other pins as in 0.21.1: vasya-engine v0.14.4, vasyaapp-native v0.11.1.

## [0.21.1] - 2026-12-17

### Fixed
- vasya-server no longer aborts when the Telegram connection drops with a request in flight. grammers-mtsender 0.8.1 turned a read error into an invocation error through two `From` impls that called each other and overflowed the stack; vasya-engine now vendors a fixed copy, and each consumer repeats its `[patch.crates-io]` line. Pins vasya-engine v0.14.4 (vasya-server 0.3.4) and vasyaapp-native v0.11.1.
- In-chat search finds messages in WhatsApp and email chats and in Telegram accounts that are offline on the server: the web app searches its own copy of the messages and merges in the server hits. Pins vasyaapp v1.0.2 (plus a test-only fix of the parity probe), whose desktop build also runs engine v0.14.4.

## [0.21.0] - 2026-12-17

### Added
- Chats and messages survive a server restart: vasya-engine keeps the chat list, recently read message pages and a change log (seq) in `data_dir/store.db` (new crate vasya-store, SQLite, rows sealed with ChaCha20-Poly1305 under a key derived from the session master key). After a restart the chat list comes from disk instead of a full dialog listing. GraphQL gets `query sync(since, epoch)` and `subscription changes(since, epoch)`, so a client keeps one cursor and never reloads a whole list after a reconnect. Pins vasya-engine v0.14.3 (vasya-server 0.3.3), which also fixes read marks in supergroups.

### Changed
- Vasya 1.0: the interface is rewritten from React 19 to SolidJS 2 and looks like 0.29.1. The web app keeps chats and the newest 200 messages per chat in IndexedDB, paints from that copy at start and follows the change feed over one WebSocket; logging out of an account drops its copy. The desktop window keeps the 0.29 data path. Pins vasyaapp v1.0.1.
- The native apps build against the same engine: pins vasyaapp-native v0.11.0 (engine v0.14.3, was v0.7.2).
- The local install builds the UI with Bun (`bun install --frozen-lockfile`, `bun run build`); vasyaapp has no npm lockfile any more.

## [0.20.2] - 2026-12-17

### Fixed
- A reload opens the account that was open, not the add-account screen: an add left unfinished no longer looks like a sign-out. The web version stops logging an STT settings error on every load. Pins vasyaapp v0.29.1. Other pins as in 0.20.1.

## [0.20.1] - 2026-12-17

### Fixed
- The web client no longer gets a cross-origin warning in Firefox on every API call: the server's CORS preflight lists the requested headers (Authorization included) instead of `*`. Pins vasya-engine v0.13.4 (vasya-server 0.2.4). Other pins as in 0.20.0.

## [0.20.0] - 2026-12-17

### Added
- Every part says its version: the Settings sidebar shows "Vasyapp 0.29.0" and, in the web version, the server build; `GET /api/v1/health` returns `{status, service, version}` and vasya-server logs its version at start; vasya-mcp 0.4.1 reports the version from its manifest. Pins vasyaapp v0.29.0 and vasya-engine v0.13.3 (vasya-server 0.2.3).

### Fixed
- The local install builds vasya-server from the pinned engine before copying it, so an update no longer installs a stale binary.

## [0.19.0] - 2026-12-16

### Added
- Settings > Accounts: one page with every account of every network (Telegram, WhatsApp, email), grouped by network, with open, add and remove. One network catalog drives the add picker, this page and the account menu, so social networks plug in at one place. It replaces Settings > Messengers; the account menu no longer uses the Telegram sign-out for WhatsApp and email accounts: pins vasyaapp v0.28.0. Other pins as in 0.18.1.

## [0.18.1] - 2026-12-16

### Fixed
- Folder tabs fit the sidebar in every language; hidden tabs are shown by a faded edge and scroll with the mouse wheel: pins vasyaapp v0.27.2. Other pins as in 0.18.0.

## [0.18.0] - 2026-12-16

### Added
- The interface speaks 32 languages (Chinese, Japanese, Ukrainian, Polish, the main European languages, Arabic, Hebrew and Persian with right-to-left layout, and more), picks the system language on first launch, and the speech-to-text and translation pickers offer the same list; menus, attachment labels and notifications are translated too: pins vasyaapp v0.27.1. Other pins as in 0.17.3.

## [0.17.3] - 2026-12-16

### Fixed
- Folders and tabs are kept per account and saved again ("Failed to save tabs" is gone); the server refuses placeholder account ids such as "None" and drops the one that was stored: pins vasyaapp v0.26.3 and vasya-engine v0.13.2 (vasya-server 0.2.2). Other pins as in 0.17.1.

## [0.17.2] - 2026-12-16

### Fixed
- Local install builds the vasya-mcp server too, so an MCP client no longer fails to start after a clean checkout (missing `@modelcontextprotocol/sdk`). Pins as in 0.17.1.

## [0.17.1] - 2026-12-16

### Fixed
- Voice notes sent and played as voice notes; account switch shows the right chats at once and no longer hits Telegram FLOOD_WAIT: pins vasyaapp v0.26.2 and vasya-engine v0.13.1 (vasya-server 0.2.1, WhatsApp sidecar 0.6.1). Other pins as in 0.17.0.

## [0.17.0] - 2026-12-16

### Fixed
- Account switch no longer mixes chat lists; more skeletons; CIS providers dropped from email presets: pins vasyaapp v0.26.0. Other pins as in 0.16.0.

## [0.16.0] - 2026-12-16

### Added
- Skeleton loading states and account switch that hides old data: pins vasyaapp v0.25.0. Other pins as in 0.15.0.

## [0.15.0] - 2026-12-16

### Added
- Email account presets (Gmail, Outlook, Yahoo, iCloud, Yandex, Mail.ru and more): pins vasyaapp v0.26.0. Other pins as in 0.14.0.

## [0.14.0] - 2026-12-16

### Added
- Auto theme by account and coloured account rings: pins vasyaapp v0.26.0. Other pins as in 0.13.0.

## [0.13.0] - 2026-12-16

### Added
- Unread counters for WhatsApp chats: pins vasya-engine v0.13.0 (sidecar 0.6.0) and vasyaapp v0.26.0. The local web page is now served with `Cache-Control: no-cache` for index.html, so a new build shows up on reload. Other pins as in 0.12.0.

## [0.12.0] - 2026-12-16

### Added
- Chat list like the original messengers (time, "You:", live order and preview for own messages): pins vasya-engine v0.13.0 (sidecar 0.5.1) and vasyaapp v0.26.0. Other pins as in 0.11.0.

## [0.11.0] - 2026-12-16

### Added
- Editing messages by arrow keys and editing in WhatsApp chats: pins vasya-engine v0.13.0 (sidecar 0.5.0) and vasyaapp v0.26.0. Other pins as in 0.10.3.

## [0.10.3] - 2026-12-16

### Fixed
- Pins vasya-engine v0.13.0: WhatsApp text send waits for the session and repeats a rejected send once. Other pins as in 0.10.2.

## [0.10.2] - 2026-12-16

Pins: vasya-engine v0.13.0, vasyaapp v0.26.0 (engine v0.11.1), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Fixed

- vasya-engine 0.11.2: sending a file survives a dropped WhatsApp link (waits for the session, retries) instead of "Internal server error".

## [0.10.1] - 2026-12-16

Pins: vasya-engine v0.11.1, vasyaapp v0.26.0 (engine v0.11.1), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Fixed

- vasyaapp 0.20.1: a file being sent shows its name, not "(empty message)". vasya-engine 0.11.1: the sidecar logs upload and send times.

## [0.10.0] - 2026-12-16

Pins: vasya-engine v0.11.0, vasyaapp v0.20.0 (engine v0.11.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- vasya-engine 0.11.0: sending files (photo, video, voice, audio, document) from a linked WhatsApp number through the sidecar, `POST /api/v1/whatsapp/accounts/{acc}/chats/{chat}/media`.
- vasyaapp 0.20.0 uses it for the attach button in WhatsApp chats.

## [0.9.2] - 2026-12-16

Pins: vasya-engine v0.10.2, vasyaapp v0.19.2 (engine v0.10.2), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- vasya-engine 0.10.2: the linked number's own picture (`/avatar/me`) and author ids for old messages of two-person groups.
- vasyaapp 0.19.2: the account circle shows the own picture.

## [0.9.1] - 2026-12-16

Pins: vasya-engine v0.10.1, vasyaapp v0.19.1 (engine v0.10.1), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Fixed

- vasya-engine 0.10.1: sidecar no longer turns edits, deletions, reactions and album parents into "[media]" bubbles; contacts, locations and polls get readable labels.
- vasyaapp 0.19.1: chat pictures no longer get lost when they arrive before the chat list.

## [0.9.0] - 2026-12-16

Pins: vasya-engine v0.10.0, vasyaapp v0.19.0 (engine v0.10.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- vasya-engine 0.10.0: WhatsApp profile pictures. The personal sidecar fetches a contact's or group's picture (disk cache, one lookup at a time) and the server serves it at `GET /api/v1/whatsapp/accounts/{acc}/avatar/{jid}`. Group messages carry `sender_id` (the author's JID) next to the push name.
- vasyaapp 0.19.0 shows the pictures in the chat list, the header and beside group members' messages; the new-chat menu no longer opens off-screen.

## [0.8.0] - 2026-12-16

Pins: vasya-engine v0.9.0, vasyaapp v0.18.0 (engine v0.9.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- vasya-engine 0.9.0: the personal WhatsApp sidecar downloads photos, videos, voice notes, documents and stickers and keeps them on its own disk; the server passes them to the app through `GET /api/v1/whatsapp/accounts/{acc}/messages/{msg}/media`. Provider messages carry an optional `media` field.
- vasyaapp 0.18.0 shows those attachments in the one interface.

### Fixed

- vasya-engine 0.9.0: WhatsApp group names (the sidecar asks for the group list on connect).

## [0.7.0] - 2026-12-15

Pins: vasya-engine v0.8.2, vasyaapp v0.17.0 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Changed

- vasyaapp 0.17.0: WhatsApp and email accounts use the same interface as Telegram (chat list, conversation, composer, translation) instead of the separate inbox of 0.16.0. A transport wrapper maps provider chats and messages to Telegram-shaped data; provider accounts join the account circles.

### Fixed

- deploy/local/install.sh no longer kills the sidecar it has just started (the `kickstart -k` after bootstrap raced the new instance for port 8788 and left a stray process).

## [0.6.0] - 2026-12-15

Pins: vasya-engine v0.8.2, vasyaapp v0.16.0 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- vasyaapp 0.16.0: WhatsApp and email accounts appear in the main interface as an inbox (account tabs, chat list, conversation, translation, sending). Before, a linked number was visible only in Settings > Messengers.

### Fixed

- vasya-engine 0.8.2: the personal WhatsApp sidecar keeps the chats and recent messages the phone sends when a number is linked. History comes only at linking, so an account linked earlier must be removed and linked again.

## [0.5.3] - 2026-12-15

Pins: vasya-engine v0.8.1, vasyaapp v0.15.1 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Changed

- vasya-engine 0.8.1: the personal WhatsApp sidecar is listed on the phone as a Firefox browser on Mac OS instead of the library default "rust". Label only: the number can still be banned. Takes effect when the number is linked again.

## [0.5.2] - 2026-12-15

Pins: vasya-engine v0.8.0, vasyaapp v0.15.1 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- **Personal WhatsApp number in the local web version**: a third launchd agent runs the whatsapp-personal sidecar on 127.0.0.1:8788, with a generated shared token with vasya-server. "Link a personal number" now returns a QR code instead of "sidecar not configured". The sidecar is an unofficial client: linking a number breaks WhatsApp's terms and can get it banned. The QR step was checked; no real number has been linked yet.

## [0.5.1] - 2026-12-15

Pins: vasya-engine v0.8.0, vasyaapp v0.15.1 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Changed

- vasyaapp 0.15.1: adding an account always starts with a choice of network (Telegram, WhatsApp, Email), also on first start and in the local web version.

## [0.5.0] - 2026-12-15

Pins: vasya-engine v0.8.0, vasyaapp v0.15.0 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- **Local always-on web version** (`deploy/local`): vasya-server and the built VasyaApp web UI run as two launchd agents on this Mac, loopback only (API 127.0.0.1:8790, UI 127.0.0.1:8791, embedded auth with a generated token, CORS limited to the UI origin). State and generated keys live in ~/.vasya-web (mode 600/700). `install.sh` rebuilds the UI and swaps the binary after a release. Nothing is exposed beyond the machine.

## [0.4.1] - 2026-12-15

Pins: vasya-engine v0.8.0, vasyaapp v0.15.0 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Changed

- vasyaapp 0.14.2: the "+" next to the account circles now asks which network to add (Telegram, WhatsApp, Email) instead of opening Telegram sign-in.
- vasyaapp 0.15.0: the chat list panel can be resized by dragging its edge.

## [0.4.0] - 2026-12-14

Pins: vasya-engine v0.8.0, vasyaapp v0.14.1 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro v0.0.3 (undefined), vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- **Email accounts form** in the app (vasyaapp 0.14.0): add any IMAP and SMTP mailbox, read and send. Not yet tried against a real mail server.
- **Pin and archive chats** (vasyaapp 0.14.1), kept on the device, not synced with Telegram.

### Changed

- Landing 0.0.3: WhatsApp and Email are marked Beta instead of Planned, with three short points on WhatsApp, own-key translation and MCP.

## [0.3.0] - 2026-12-14

Pins: vasya-engine v0.8.0, vasyaapp v0.13.0 (engine v0.8.0), vasyaapp-native f485594 (engine v0.7.2), vasya-landing-astro 9ddd36b, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- **Message actions** (engine v0.8.0, vasyaapp v0.13.0): reply, edit, delete (up to 100 at once) and pin over REST, the desktop app and web build, and vasya-mcp 0.4.0. Two new agent-key scopes, `messages:edit` and `messages:delete`; old keys do not get them.

## [0.2.0] - 2026-12-14

Pins: vasya-engine v0.7.2, vasyaapp v0.12.0 (engine v0.7.1), vasyaapp-native main f485594 (engine v0.7.2), vasya-landing-astro 9ddd36b, vasya-landing b9ae5f7, vasya-backend ca60a4c, sdvg-vasyapp 822c9eb.

### Added

- **WhatsApp as a provider** (engine v0.5.0): chat-export import and the official Business Cloud API, with a signed webhook.
- **Personal WhatsApp numbers** (engine v0.6.0) through a separate sidecar program, `vasya-engine/sidecars/whatsapp-personal`, kept out of the engine build on purpose: it breaks WhatsApp's terms and its library links a different SQLite.
- **Several translation providers** (engine v0.7.0): OpenRouter, OpenAI-compatible and Anthropic native, with presets; originals stay readable on both sides.
- **MCP for Claude Code** (vasya-mcp 0.3.0 in vasyaapp): WhatsApp and email through generic provider tools.
- **Messengers settings** in vasyaapp 0.12.0: add WhatsApp accounts, link by QR, read, translate, reply.
- `vasya-engine` now appears in the README and is the shared engine of both apps.

### Changed

- Events on the SSE stream carry a `provider` field (engine v0.7.2).
- vasyaapp-native follows the engine (v0.3.0 to v0.7.2); it has no UI for the new providers yet.

### Fixed

- Agent keys with an account allowlist could reach other accounts through the generic provider routes (engine v0.7.1).
- WhatsApp events never reached the SSE stream (engine v0.7.2).

## [0.1.0] - 2026-11-21

Pins: vasya-engine v0.3.0, vasyaapp (QR login, bulk leave), vasyaapp-native on engine v0.3.0.

### Added

- Workspace with submodules (vasyaapp, vasyaapp-native, vasya-landing, vasya-landing-astro, vasya-backend, sdvg-vasyapp).
- `vasya-engine` submodule: the Telegram core and the REST/GraphQL server shared by both apps, with pluggable providers (Telegram, then Email in v0.3.0).
- Design notes: `docs/architecture-audit.md`, `docs/provider-modules.md`.
