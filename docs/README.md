# docs

Everything written about this site lives here. The code is in `src/`, the
importable n8n workflows are in `n8n/`.

| Path | Holds |
|---|---|
| `MAP.md` | Status board, open to-dos, history. Read first |
| `design-system.md` | The "One working day" look |
| `deploy.md` | Vercel runbook: setup, env vars, custom domain, rollback, health check |
| `films.md` | Film rendering and sound rules |
| `conventions.md` | Working notes and design feedback |
| `system/` | Strategy and the site's own map. `01-website-map.md` is the one to keep in sync with the code |
| `specs/` | Build specs: lead send, n8n lead webhook |
| `reference/folioblox.html` | Saved Framer template from an earlier look. Not the current design |

## Where the code lives

| Path | Holds |
|---|---|
| `src/App.jsx` | Routes and redirects |
| `src/pages/HomePage.jsx`, `src/pages/home/` | Home: one working day, scroll is the clock |
| `src/pages/service/` | `/websites`, `/software`, `/ai` and their shared parts |
| `src/pages/work/` | `/projects`, case pages, reels |
| `src/pages/start/` | The six questions and the result |
| `src/pages/about/`, `src/pages/contact/` | About and Contact |
| `src/demos/` | The three demo websites |
| `src/sky/` | The sky, sun and ink colour by hour |
| `src/scroll/` | Smooth wheel scroll (lazy) and scroll position |
| `src/components/` | Nav, footer, the plan button and closing ask |
| `src/index.css` | Tokens, type, buttons, the white piece, nav, footer. Loads first, on purpose |
| `src/data.js`, `src/work.js` | Site facts and copy; the list of work |
| `tests/` | Playwright scripts (how to run: `system/01-website-map.md`) |
