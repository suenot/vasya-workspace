# Social networks in Vasya: LinkedIn, X, Instagram, Pinterest, TikTok, Threads, Facebook, YouTube comments

LinkedIn, X, Instagram, Pinterest, TikTok, Threads, Facebook and YouTube are providers like email and WhatsApp (see [provider-modules.md](provider-modules.md)). They show the direct messages of your own personal account; YouTube has none, so there it is the comments on your own channel. The seven networks with messages give a personal account no official way to do that from another program, and YouTube's own API needs a developer project with a key, so a separate service per network drives the network's own page in a browser.

| | Service | Local port | Sign-in needs | Opening a chat in Vasya | Longest message |
|---|---|---|---|---|---|
| LinkedIn | [linkedin-automation](https://github.com/suenot/linkedin-automation) | 8794 | Your LinkedIn password | Leaves it unread on LinkedIn | 8000 characters |
| X | [x-automation](https://github.com/suenot/x-automation) | 8797 | Your X password and your chat PIN | Marks it as read on X | 8000 characters |
| Instagram | [instagram-automation](https://github.com/suenot/instagram-automation) | 8799 | Your Instagram password | Leaves it unread on Instagram | 1000 characters |
| Pinterest | [pinterest-automation](https://github.com/suenot/pinterest-automation) | 8800 | Your Pinterest password | May mark it as read on Pinterest (not known yet) | 1000 characters, most emoji count as two |
| TikTok | [tiktok-automation](https://github.com/suenot/tiktok-automation) | 8801 | Your TikTok password | Leaves it unread on TikTok until you reply | 6000 characters, most emoji count as two |
| Threads | [threads-automation](https://github.com/suenot/threads-automation) | 8798 | Your Threads or Instagram password | Leaves it unread on Threads, also when you reply | 1000 characters, most emoji count as two |
| Facebook | [facebook-automation](https://github.com/suenot/facebook-automation) | 8802 | Your Facebook password; the PIN of your encrypted chats if you have one | Marks it as read on Facebook | 8000 characters |
| YouTube comments | [youtube-automation](https://github.com/suenot/youtube-automation) | 8803 | Your Google password; choose the channel | Changes nothing on YouTube | 10000 characters |

The services are built on [inbox-automation](https://github.com/suenot/inbox-automation) and answer the same API, so vasya-server reaches them with one client (crate `vasya-channel-automation`) and the app shows them with one set of screens.

**Risk.** LinkedIn's User Agreement and the rules of X, Instagram, Pinterest, TikTok, Threads, Facebook and YouTube forbid or restrict automated access outside their official APIs. The network may end the session, ask for a verification or restrict the account. Use it for your own account at a human pace; each service allows 40 sends a day per account.

## Add an account

1. Run the web version with `deploy/local/install.sh`; with [uv](https://docs.astral.sh/uv/) installed it also starts the eight services.
2. VasyaApp: Settings > Accounts > Add account > LinkedIn, X, Instagram, Pinterest, TikTok, Threads, Facebook or YouTube > Sign in.
3. The network's window opens on the computer where the server runs. Sign in there. The password goes only to the network's page; the window closes by itself and the account appears in the rail.

X encrypts its chats. In the same window it asks for your chat PIN, or offers to create one; without the PIN this browser cannot read the messages. The PIN goes only to X's page too.

Facebook asks for the PIN of your end-to-end encrypted chats after the password. Enter it, or choose to go on without restoring them: the window closes only after your answer. Without the PIN older encrypted messages stay without text in Vasya.

One YouTube account in Vasya is one channel. Add another account for another channel.

When the network ends the session, the row in Settings says so and offers "Sign in again".

## Comments are public

A YouTube comment with its replies is one chat, and what you send there is a public reply under the video. Vasya keeps this apart from messages:

- the list is headed "Public comments" and has no chat tabs;
- the field says "Everyone can read your replies";
- vasya-server refuses a reply that does not carry `"public": true` (400, nothing is published). The app adds it for a YouTube account; an agent has to pass `public` in `send_provider_message`.

## Publish a post

The "New Chat" menu has "New Post" when an account of X, Instagram or TikTok is connected. Choose the account, write the text, add photos or a video, and confirm: a post is seen by other people, so nothing goes out before that question. Publishing takes up to several minutes in the network's own page. The window may be closed; the result comes back with a link to the post, or with the reason why it was not published.

| | Text only | Photos | Video | Longest text | Who sees it | AI label |
|---|---|---|---|---|---|---|
| X | yes | up to 4, 5 MB each | mp4, 512 MB | 25000 characters; X itself refuses more than 280 on a free account | everyone | no |
| Instagram | no | up to 10, 30 MB each | mp4, 512 MB | 2200 characters | everyone | yes |
| TikTok | no | up to 35, 20 MB each | mp4, mov, webm, 1 GB | 4000 characters | everyone, friends or only you | yes |

- One request is published once. If the network does not confirm, the post counts as uncertain: look at your profile before you try again.
- Each service publishes 5 posts a day per account (`X_AUTOMATION_DAILY_POSTS` and the same for the others).
- Only a person can publish. vasya-server refuses a post without `public=true` in the address, and agent keys get 403 on these routes.
- LinkedIn, Pinterest, Threads, Facebook and YouTube do not publish from Vasya yet.

## Another server

vasya-server needs `AUTH_MODE=embedded` and two variables per network: `VASYA_LINKEDIN_URL` and `VASYA_LINKEDIN_TOKEN`, `VASYA_X_URL` and `VASYA_X_TOKEN`, `VASYA_INSTAGRAM_URL` and `VASYA_INSTAGRAM_TOKEN`, `VASYA_PINTEREST_URL` and `VASYA_PINTEREST_TOKEN`, `VASYA_TIKTOK_URL` and `VASYA_TIKTOK_TOKEN`, `VASYA_THREADS_URL` and `VASYA_THREADS_TOKEN`, `VASYA_FACEBOOK_URL` and `VASYA_FACEBOOK_TOKEN`, `VASYA_YOUTUBE_URL` and `VASYA_YOUTUBE_TOKEN`. The URL is a loopback http address; the token has at least 24 characters and equals the service's own `LINKEDIN_AUTOMATION_TOKEN`, `X_AUTOMATION_TOKEN`, `INSTAGRAM_AUTOMATION_TOKEN`, `PINTEREST_AUTOMATION_TOKEN`, `TIKTOK_AUTOMATION_TOKEN`, `THREADS_AUTOMATION_TOKEN`, `FACEBOOK_AUTOMATION_TOKEN` or `YOUTUBE_AUTOMATION_TOKEN`. A network without them answers 501. The sign-in window needs a screen on that computer. The engine built into the desktop app offers none of them.

## API

`{network}` is `linkedin`, `x`, `instagram`, `pinterest`, `tiktok`, `threads`, `facebook` or `youtube`. Human session only (agent keys get 403): `GET` and `POST /api/v1/{network}/accounts`, `POST /api/v1/{network}/accounts/{acc}/login`, `DELETE /api/v1/{network}/accounts/{acc}`.

Chats, history and sending use the generic routes `/api/v1/providers/{network}/accounts/{acc}/chats[/{chat}/messages]` and the MCP provider tools, with agent key scopes. `offset` of the history is the id of the oldest message already shown. Live messages arrive on `/events` as `{network}:new-message`, for example `linkedin:new-message`. When the network does not confirm a send, the answer is 502 and says the message may have been sent: look at the conversation before sending again.

Posts are for a human session only too: `GET /api/v1/{network}/publishing` says what the network takes (`null` when it does not publish), `POST /api/v1/{network}/accounts/{acc}/posts?public=true` takes a multipart form (first the part `post` with JSON, then the files as `media`) and answers 202, and `GET /api/v1/{network}/accounts/{acc}/posts[/{request}]` gives the state: `preparing`, `submitting`, `published`, `failed` or `uncertain`.

## Limits

- Text messages in existing conversations. An attachment is shown by its kind with a note to view it on the network; it is not downloaded or sent.
- The chat list holds the latest 100 conversations.
- A message request has to be accepted on the network itself first.
- A professional Instagram account shows its Primary folder only.
- On Threads an unread chat shows 1 however many messages are new, and a live chat can be read but not answered.
- Facebook shows the main list of Messenger: message requests, spam and archived chats are not in it, and neither are the chats of a Page.
- A long message to Instagram, Pinterest, TikTok, Threads or Facebook takes up to about a minute to send, because it is typed one character at a time.
- YouTube comments have no unread mark, new ones show up within about three minutes, and an old comment has only an approximate date, because YouTube Studio says no more than "2 months ago".
- New Pinterest messages show up within about 30 seconds: its page is asked for the list of conversations at that pace.
- Checked so far: the services read real conversations on LinkedIn, Instagram, Threads and Facebook and real comments on YouTube; everything else, including the whole chain through Vasya for all eight networks, ran against invented conversations. No live X, Pinterest or TikTok chat has been read yet, and nothing has been sent to a live chat or published under a real video on any network. Posts were checked in the live pages of X, Instagram and TikTok up to the last button, without the click. These parts need people with real accounts: [testers wanted](https://github.com/suenot/vasyaapp/issues/123).

## Add another network

1. Its package gets a client on inbox-automation and a `serve` command.
2. vasya-engine: one row in `NETWORKS` of `vasya-channel-automation`.
3. vasyaapp: one entry in `src/transport/automationNetworks.ts`, its colours and its mark.
4. Here: a port in `deploy/local/run-automation.sh`, a URL in `run-server.sh`, a pinned release in `install.sh`, and a row in the table above.
