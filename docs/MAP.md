# MAP: status board and open to-dos

Read this first each session, then `CLAUDE.md`. Keep it current: update the board and to-dos whenever a change ships.

## System

```mermaid
flowchart LR
  V[Visitor] --> S[React + Vite site on Vercel, deploys from main]
  S -->|"/api/lead (vercel.json rewrite)"| N[n8n: Portfolio - Lead intake]
  N --> G[Google Sheet: Portfolio leads]
  N --> M[Gmail alert + auto-reply]
  N --> R[09:30 IST reminder for leads unanswered 24h]
  D[src/data.js: site facts and copy] --> S
  W[src/work.js: the one list of work] --> S
  S --> X[three demo websites under /demos, send nothing]
```

## Status board

**The "One working day" site is live since 2026-12-26.** It replaced "Dusk"; to go back, revert its merge on `main` (before it: `1431461`).

| Area | State | Where to read |
|---|---|---|
| New look: sky by the hour, home as one day, three service pages, About, Contact, work and case pages | Live 2026-12-26 | `docs/design-system.md`, `docs/system/01-website-map.md` |
| `/start` six questions with result | Live 2026-12-26 | `docs/system/01-website-map.md`, `docs/specs/contact-form.md` |
| Three demo websites (clinic booking, client portal, instant estimate) | Live 2026-12-26 | `docs/system/01-website-map.md` |
| Lead intake (n8n) | Live | `n8n/README.md`, `docs/specs/n8n-lead-webhook.md` |
| Hosting | Vercel team `aniket-s1`, project `aniket-portfolio`, deploys from `main` | `docs/deploy.md` |
| Product films | Kept in the repo, not shown by the new site | `docs/films.md` |
| Strategy, pricing, roadmap | Reference (the site shows no prices) | `docs/system/02-service-catalog.md`, `docs/system/05-icp-positioning.md`, `docs/system/06-roadmap.md` |

## Docs index

- [Website map: routes, pages, data, /start, demos, tests](system/01-website-map.md) (keep in sync with code)
- [Service catalog and price bands](system/02-service-catalog.md)
- [ICP and positioning](system/05-icp-positioning.md)
- [Client landing engine](system/03-client-landing-engine.md) and [fulfillment system](system/04-fulfillment-system.md)
- [Roadmap](system/06-roadmap.md)
- [Films](films.md), [conventions](conventions.md), [design system](design-system.md), [deploy](deploy.md), [docs index](README.md)

## Open to-do list

- Reconnect both Google sign-ins in n8n (Sheets and Gmail; Aniket only), then send one more real `/start` request and check it reaches the sheet and inbox. The one sent on 2026-12-26 did not. Until then a visitor is told, and gets the WhatsApp and email buttons.
- Safer lead workflow drafted, not installed: [n8n/UPGRADE-V3.md](../n8n/UPGRADE-V3.md) saves each lead in n8n first and warns by a route that is not Google.
- 95 files in `public/` (about 18 MB) are not read by the site but are named in `remotion/` or `scripts/`: keep them while the films are kept. The 42 that nothing named were deleted on 2026-12-26 (last in `f5596fc`).
- Open PR #80 (a plan sheet from the earlier AI brand work): decide whether to merge or close.
- Everything under "Blocked on Aniket" below.

## Blocked on Aniket

- Branded domain: set `site.origin` in `src/data.js`. The canonical links, share tags, JSON-LD, robots.txt and sitemap.xml follow from it. The share picture is made by `scripts/render-og.mjs`.
- Vercel Web Analytics switched on in the project dashboard (not checked; custom events need a plan that includes them).
- A `Service` column in the "Portfolio leads" sheet (not checked).
- Case study numbers, a testimonial, a CV, his story and a LinkedIn link. The new site has no slot for any of these yet.

## History

- 2026-09-11: real email and WhatsApp number set in `src/data.js`.
- 2026-09-27: lead intake live. `vercel.json` rewrites `/api/lead` to the n8n workflow, so the n8n host never reaches the browser. `VITE_LEAD_WEBHOOK_URL`, if set, overrides it; set it for local dev, where the rewrite does not exist.
- 2026-10-09: start flows, AI check and lead fields (`lead_temp`, UTM tags). Flows and prices since removed; the lead fields stay (`n8n/UPGRADE-2026-10.md`).
- 2026-10-25: AI brand pages under `/ai` went live (PRs #81, #83; `docs/work/ai-brand-2/spec.md`). Since removed; those addresses now redirect.
- 2026-12-25: work-first redesign live (PR #88; `docs/work/work-first/spec.md`).
- 2026-12-26: "One working day" replaces "Dusk": new look, `/start` in six questions, three demo websites, no prices. Live the same day.
