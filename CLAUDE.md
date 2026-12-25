# CLAUDE.md

Portfolio site for Aniket: sells websites, custom software and AI/automation to
service businesses. One site, three service areas, each with its own page
(`/websites`, `/software`, `/ai`, listed in `services` in `src/data.js`); see
[docs/system/05-icp-positioning.md](docs/system/05-icp-positioning.md) for why
it is not three sites.

**Goal: win client work *and* land jobs.** Audience is "both, client-leaning";
when a change serves only one, serve the buyer.

**Read first: [docs/MAP.md](docs/MAP.md)** (system diagram, status board, open to-dos, blockers).

## Commands

```bash
npm run dev      # vite, port 5173
npm run build    # must pass before any commit
npm run lint     # eslint, must stay clean
```

## Stack

React 18 · Vite 5 · React Router 6 · Inter + Archivo (fontsource) · Lenis · no backend.
**Adding a runtime dependency needs a reason.** `three`, `@react-three/*` and
`string-tune` are still in `package.json`; nothing in `src/` imports them.

`remotion/` renders films into `public/videos/`; the site shows none of them
now ([docs/films.md](docs/films.md), `remotion/CLAUDE.md`).

**Live on Vercel**, deploying from `main` on every push. `vercel.json` holds
the SPA rewrite and the `/api/lead` rewrite: delete it and every deep link 404s
on refresh. Runbook: [docs/deploy.md](docs/deploy.md). **The GitHub repo must
stay public** (the Vercel free plan blocks deploys from a private repo).

## How to work here (global Main + Subagent pattern)

Follows `~/.claude/CLAUDE.md`: Sonnet Medium main session; Haiku subagents
for search, logs, renders and anything reading more than ~5 files (return paths
and a summary, not contents); Sonnet for scoped edits and tests; Opus only when
asked. Films follow `remotion/CLAUDE.md` (shot list approved before any code,
preview before full render). High effort for architecture, multi-file
migrations and deploys. Escalate one tier only after a failed attempt. One task
per session. Pass `model` on every subagent launch.

## Layout

    src/      code        public/   static assets
    docs/     all prose   n8n/      workflows
    tests/    Playwright scripts, run by hand

In `src/`: `pages/` (home, service, work, about, contact, start), `sky/` (the
day behind every page), `scroll/`, `components/` (nav, footer, buttons),
`demos/` (three demo websites, each its own look and chunk), `data.js` (site
facts), `work.js` (the one list of work).

## Rules that fail silently

Break any of these and nothing errors; it just looks or behaves wrong.

1. **`index.css` imports before `App.jsx` in `main.jsx`.** Reverse it and every
   page stylesheet loads ahead of the base sheet, so `index.css` wins every
   specificity *tie*; a page override that ties simply does nothing.
2. **Every stylesheet stays loaded after a visit.** Nest page styles under one
   page class (`.home { ... }`).
3. **Every page sets its sky** with `useSky` (home uses `useDay`), or it keeps
   the last page's. On the sky use `--ink` and friends; inside `.pc`, dark ink.
4. **A new page goes into `routes` in `vite.config.js`**, or the sitemap misses it.
5. **The live lead intake reads the `/start` field names.** Do not rename one;
   `tests/start.cjs` checks the exact set.
6. **Never hardcode an email**: import `site.email` from `src/data.js`.
7. **Every piece of work shows its `status` label**, and made-up data says so.
8. **Never import `scroll/lenis.js` statically.** It is a lazy chunk, off for
   reduced motion and touch.

## House rules

- **Never invent content.** Project numbers, testimonials and a CV are not
  supplied: leave them out and say what is missing. No placeholder testimonials,
  made-up metrics or stock photo presented as a product screenshot. No prices,
  client or brand names on the site. No event or wedding photos (public repo).
- **Plain-language copy.** No dev jargon in visible site text; tool names only
  in the closed developers panel. **No em dashes in visible copy.**
- **Design:** "One working day", [docs/design-system.md](docs/design-system.md)
  is the source of truth. One piece leads a screen, with few words.
  Rejection history: [docs/conventions.md](docs/conventions.md).
- **Verify before claiming.** Test like a user with Playwright and screenshot
  proof; he cannot open Vercel previews, so send screenshots.
- Files are mixed CRLF/LF: match the file you edit.

## Deeper docs

| File | Holds |
|---|---|
| [docs/MAP.md](docs/MAP.md) | System diagram, status, to-dos, blockers, dated history |
| [docs/system/01-website-map.md](docs/system/01-website-map.md) | Routes, pages, data, `/start`, demos, tests. **Keep in sync.** |
| [docs/system/02-service-catalog.md](docs/system/02-service-catalog.md) | Offers and price bands (the site shows no prices) |
| [docs/system/05-icp-positioning.md](docs/system/05-icp-positioning.md) | Locked positioning line, ICP language |
| [docs/films.md](docs/films.md) | Film rendering and sound rules |
| [docs/conventions.md](docs/conventions.md) | Scraping, subagent choice, probe traps, design feedback |
| [docs/deploy.md](docs/deploy.md) | Vercel runbook |
| [docs/design-system.md](docs/design-system.md) | "One working day" design system |
| [docs/specs/contact-form.md](docs/specs/contact-form.md), [docs/specs/n8n-lead-webhook.md](docs/specs/n8n-lead-webhook.md) | Lead send and webhook |
| [docs/README.md](docs/README.md) | Index of docs and where code lives |
