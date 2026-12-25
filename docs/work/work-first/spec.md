# Work first (approved 2026-12-25)

**Goal:** a visitor sees real work on the first screen, trusts it, and messages.

**Look: "One light".** Near-black ground and the saffron stream stay. One moving thing per screen.
No glow on cards. Saffron only on the main button, the selected tab and the one serif word.
Big, readable, full-colour pictures. Short captions. Polished, calm, premium; never a wall of cards or tags.

**Data:** `src/work.js` is the only list of work. `data.js` and `work.js` are edited by the lead session only.
Tabs come from `activeTypes`, so a type with nothing cleared to show has no tab.

| Slice | Owns | Done when |
|---|---|---|
| Home | `src/pages/HomePage.jsx`, `src/pages/home/stage/**` | 1440x900: 6 screens or fewer, about 500 words, work on the first screen |
| Projects | `src/pages/ProjectsPage.jsx`, `ProjectDetailPage.jsx`, new files in `src/pages/projects/` | Tabs filter, every tile opens, retired demos still open by URL |
| Pictures | `public/work/**`, `src/bill-tracker.js`, `public/lead-research*`, `public/walkthroughs/lead-research/**`, `scripts/covers/lead-research.html`, its cover and film | Only made-up people, firms and bills in every pixel |
| About and docs | `src/pages/about/**`, `AboutPage.*`, `docs/system/01-website-map.md`, `docs/design-system.md` | Shorter page, no empty public slot |

**Home order:** 1 hero with the stage (tabs under it) · 2 work grid · 3 three services with prices · 4 who you deal with ·
5 how it works, one row plus the guarantee · 6 four questions (cost, time, ownership, data) · 7 close.

**Rules for all:** no invented facts, numbers or quotes. No em dashes in visible copy. Plain words. Every made-up business or data set is labelled.
Reduced motion respected. No new dependencies. Tap targets 44px. Keep `HomePage.css` one file and imported last.
