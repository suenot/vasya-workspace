# vasya-workspace

Workspace for the VasyaApp ecosystem. Each project is a git submodule.

| Repo | Visibility | Purpose |
|------|-----------|---------|
| [vasyaapp](https://github.com/suenot/vasyaapp) | public | The Telegram Client for Deep Focus |
| [vasya-engine](https://github.com/suenot/vasya-engine) | public | Shared Rust engine: Telegram, email, WhatsApp, Discord, LinkedIn, X, Instagram, Pinterest, TikTok, Threads, Facebook and YouTube providers, REST/GraphQL/SSE server, translation |
| [vasyaapp-native](https://github.com/suenot/vasyaapp-native) | public | Native GPUI / Iced desktop clients on a shared Rust engine |
| [vasya-agent](https://github.com/suenot/vasya-agent) | public | Loopback host of the agent dock: the owner's Claude Code or Codex beside VasyaApp, screen focus, UI commands over MCP |
| [vasya-landing](https://github.com/suenot/vasya-landing) | public | Landing page |
| [vasya-landing-astro](https://github.com/suenot/vasya-landing-astro) | public | Landing page (Astro) |
| sdvg-vasyapp | private | Private, needs access |
| vasya-backend | private | Private, needs access |

Version: see `VERSION` and `CHANGELOG.md` (architecture changes; each release lists the component versions it pins).

## Setup

```bash
git clone --recurse-submodules git@github.com:suenot/vasya-workspace.git
```

Private submodules fail to clone without access; that is expected.

To run the web version on your own Mac, see [deploy/local](deploy/local/README.md). There is no hosted web service.
