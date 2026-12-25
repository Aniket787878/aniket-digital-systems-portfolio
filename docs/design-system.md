# Design system: "One working day"

Approved 26 Dec 2026. Replaces Dusk. Live example: the home page (`src/pages/HomePage.jsx`, `src/pages/home/home.css`). Shared parts: `src/index.css`.

**The idea.** The site is one day. Every page sits at an hour, and the sky, the sun and the ink colour follow (`useSky(from, to)`; the home page has its own driver, `useDay.js`). The page's hour means something: the AI page is at night because that is when the AI answers.

**One picture leads every screen.** It is a *piece*: one real part of one real screen, drawn large in HTML on a white card (`.pc`), never a whole screen shrunk down. Beside it: a clock or a short heading, and one small line saying what it is ("Clinic staff app. In daily use."). Nothing else.

| Part | Use |
|---|---|
| `.h-xl` `.h-lg` `.h-sc` | Page opening, section, beside a piece. Archivo 500, tight. Never bolder, never all capitals |
| `.lede` `.tag` | One line under a heading; the small truth label |
| `.pc`, `.pc .k`, `.big` | The white piece, its label (17px), its one big number (72px, phone 44px) |
| `.made` | "Made-up data", under every piece with invented content |
| `.btn` `.btn-sm` `.btn-quiet` `.wa` | Orange is for the one main action ("Get my one-page plan", "Send me my plan"). WhatsApp is the underlined second. `.btn.solid` is the dark button on `/start` |
| `Close` in `components/Cta.jsx` | The last section of every page |
| `--ink --soft --line --bar --sh` | Colours that flip with day and night. Use these on the sky, fixed dark ink inside `.pc` |

**Rules**
- Words: a heading of up to 8 words, one line under it, stop. No explaining paragraphs. Longer answers sit behind a tap (`<details>`).
- Text inside a piece is 14px or larger, everywhere.
- No prices, client names, brand names, reviews, results or invented numbers. Every demo says it is one. No em dashes.
- No eyebrow labels over headings, no numbered sections, no card grids of icon plus heading plus text, no gradient text, no glass, no pill badges for decoration.
- Shadows fall down and left, away from the sun (`--sh`).
- Motion: a piece plays one move, once, that shows what the software does. Ease `cubic-bezier(.16,1,.3,1)`. With reduced motion everything shows its end state.
- Phone first class: 390px wide, nothing sideways, targets 44px or taller, the button in the first screen.
- Page styles are nested under one page class (`.home { ... }`), because every stylesheet stays loaded after a visit.
- The demo websites (`/demos/:slug`) are other businesses' sites: each has its own look, with no sky, nav or footer of ours.

**Check:** `npm run build`, then `node tests/shots.cjs <outDir> home projects ...` (pictures at laptop and phone; fails on errors, sideways scroll and dead links, and prints cut and small text). Look at the pictures.
