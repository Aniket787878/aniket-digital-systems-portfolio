# Website map

The site in the "One working day" look. The code is the truth; keep this file in step with it.
Look and rules: [design-system.md](../design-system.md). Status: [MAP.md](../MAP.md).

## Routes

Set in `src/App.jsx`. Every page but home is loaded on demand.

| Address | What | File |
|---|---|---|
| `/` | Home, one working day | `src/pages/HomePage.jsx` |
| `/websites`, `/software`, `/ai` | The three areas | `src/pages/service/ServicePage.jsx` |
| `/projects` | All the work (`?type=software`, `websites` or `reels`) | `src/pages/work/WorkPage.jsx` |
| `/projects/:slug` | A case page. An unknown slug goes to `/projects` | `src/pages/work/CasePage.jsx` |
| `/about` | Who builds it | `src/pages/about/AboutPage.jsx` |
| `/contact` | Three ways in, no form | `src/pages/contact/ContactPage.jsx` |
| `/start`, `/start/result` | Six questions, then the result | `src/pages/start/StartPage.jsx` |
| `/demos/:slug` | A demo website | `src/demos/DemoPage.jsx` |
| `/privacy` | What happens to what is sent | `src/pages/PrivacyPage.jsx` |
| anything else | Not found | `src/pages/NotFoundPage.jsx` |

Old addresses redirect: `/start/*` and `/ai-check/*` to `/start`, `/ai/*` to `/ai`, `/concepts/*` to `/websites`.

## What every page shares

- `src/App.jsx`: scroll position (`components/ScrollToTop.jsx`), smooth wheel scroll (`scroll/`), skip link, sky, nav, footer. A demo page (`/demos/:slug`) gets no sky, nav or footer; a wrong demo address gets the normal not-found page. App also sets each page's canonical link (`useCanonical.js`) and shows the note when `/start` answers did not arrive (`components/Unsent.jsx`).
- Nav (`components/Nav.jsx`): Work, Websites, Software, AI, About, and the "Get my plan" button (hidden on `/start`). The small-screen menu also has Contact.
- Footer (`components/Footer.jsx`): Contact, WhatsApp, Email, GitHub, Privacy.
- `components/Cta.jsx`: `PlanButton`, `WhatsAppLink` and `Close`, the closing ask with the two promises. `Close` ends home, the service pages, the work and case pages and About.
- The sky (`sky/`): three fixed layers. One clock value sets the two sky colours, the sun, the stars and light or dark ink. With reduced motion, a `useSky` page holds its first hour.

| Page | Hours of the day |
|---|---|
| Home | driven by the scroll (`pages/home/useDay.js`) |
| `/websites` | 12 to 15 |
| `/software` | 8 to 18.3 |
| `/ai` | 20 to 27 (night) |
| `/projects` | 9 to 14 |
| Case pages | each has `hours` in `pages/work/cases.js` |
| `/about` | 27 to 32 (night into morning) |
| `/start` | 32 to 33 |
| `/contact`, `/privacy` | 32 to 34 |
| Not found | 26.5 |

## What each page is made of

**Home** (`pages/HomePage.jsx`, `pages/home/Scenes.jsx`, `home.css`)

1. Opening: headline, plan button, WhatsApp, two pieces of the clinic staff app.
2. The day: a clock and five scenes (beds, calendar, website, session note, bills). The website scene links to `/demos/clinic-booking`.
3. Night, `id="servers"`: a drawing of the nightly backup, three lines on what is watched, the photo.
4. Morning: a sample one-page plan for a made-up clinic.
5. `Close`.

**Websites** (`pages/service/Web.jsx`): opening with one visit on a timeline, the three demo sites, "Every enquiry arrives complete.", questions, links to the other two areas, `Close`.

**Software** (`pages/service/Soft.jsx`): opening with today's list, three drawn moments, what runs every night (`id="servers"`), questions, links, `Close`.

**AI** (`pages/service/Ai.jsx`): a chat, a note a person approves, a job that needs no AI, what runs alone and what waits for a person, questions, links, `Close`.

Shared parts of these three and About: `pages/service/parts.jsx` (`Actions`, `Play`, `Swap`, `Ask`, `Others`, `Veil`), `useSeen.js`, `service.css`.

**About**: photo and intro, an example week, three promises, three pieces in use, `Close`.

**Contact**: WhatsApp, email and the plan button.

**Work** (`/projects`): tabs All, Software, Websites, Reels. The rows are set in `ROWS` in `WorkPage.jsx`; a new piece with no place gets its own row. The headline is "Real work first, then the demos." on All and Software, "The work." on the other two. A reel plays in place: nothing is fetched before the tap, sound starts off, one plays at a time.

**Case page**: title and truth label, one screen, two or three drawn moments (`Moments.jsx`), three facts (who uses it, what it replaced, what a person still decides), a closed "For developers" panel with the stack and credits, the next piece, `Close`.

## Data

`src/data.js` holds facts and copy used on more than one page. No prices, client names or invented numbers.

| Export | Holds |
|---|---|
| `site` | name, origin, description, email, WhatsApp number, GitHub, location |
| `seo` | title, description, share title and picture |
| `plan` | the one action: path `/start`, labels, "Free, within 24 hours." |
| `vows` | the two promises beside the closing button |
| `services` | the three areas: slug, path, name, promise |
| `whatsappPrefill` | the opening WhatsApp message for each place on the site |

`src/work.js` holds `work` (every piece, in page order) and `workTypes` (the tabs).
Each entry: `id`, `type`, `areas`, `use` (true only for something in real use), `title`, `line`, `status` (the truth label), `media`, optional `tile`, `small`, `ar`, `phone` (a demo's own phone screen, shown up to 600px wide; remake with `node scripts/render-demo-phones.cjs`), and `to` (the page it opens; a reel has none).

| id | type | status | opens |
|---|---|---|---|
| `therapist-pwa` | software | In daily use. Made-up data. | `/projects/therapist-pwa` |
| `bill-tracker` | software | In use. Made-up bills. | `/projects/bill-tracker` |
| `reel-old-tapes` | reels | Reel for a coach. | plays in place |
| `reel-change-who-i-am` | reels | Reel for a coach. | plays in place |
| `clinic-booking` | websites | Demo. Made-up clinic. | `/demos/clinic-booking` |
| `wellness-portal` | software | Demo stage. Made-up data. | `/projects/wellness-portal` |
| `client-portal` | websites | Demo. Made-up firm. | `/demos/client-portal` |
| `instant-estimate` | websites | Demo. Made-up firm. | `/demos/instant-estimate` |
| `shared-inbox` | software | Working demo. Made-up enquiries. | `/projects/shared-inbox` |
| `consent-signer` | software | Working demo. Made-up clinic. | `/projects/consent-signer` |
| `appointment-desk` | software | Working demo. Made-up clinic. | `/projects/appointment-desk` |

`src/pages/work/cases.js` holds what each of the six case pages says beyond its `work.js` entry.

## The /start questions

One question per screen. Answers stay in memory until sent; a refresh on `/start/result` goes back to `/start`. `?for=websites`, `software` or `ai` is added to the message as "Came from" and preselects nothing.

| # | Question | Answers | Moves on |
|---|---|---|---|
| 1 | What do you need most? | `system`, `ai`, `website`, `server`, `unsure` | on tap |
| 2 | What is messy today? | any of seven, plus own words (optional) | Next |
| 3 | How many people are on the team? | Just me, 2 to 5, 6 to 15, 16 to 50, More than 50 | on tap |
| 4 | When do you need it? | `asap`, `month`, `quarter`, `open` | on tap |
| 5 | Is there money set aside for this? | `set`, `month`, `compare`, `none`, plus rough amount (optional) | Next, a pick is required |
| 6 | Where do I send it? | name, email, business name or website (required), WhatsApp number (optional) | Send |

### lead_temp

`leadTemp` in `src/leadExtras.js`:

- **cold**: money is `none`, or when is `open`.
- **hot**: not cold, and money is `set` or `month`, and when is `asap` or `month`, and a WhatsApp number was given.
- **warm**: everything else.

Hot and warm see "Want to talk first?" with a WhatsApp button on the result. Cold does not.

The send itself (fields, honeypot, failure screen): [specs/contact-form.md](../specs/contact-form.md).

## The demos

Three websites for businesses that do not exist, listed in `src/demos/registry.js`. Each is its own chunk with its own look. The bar on top (`DemoPage.jsx`) says "Demo" and made-up data, and links back to `/websites` and to `/start`. Nothing is sent anywhere.

| Address | What a visitor does |
|---|---|
| `/demos/clinic-booking` | Three questions, a week of free times that thins to the ones that fit, details, a signed consent, then what the patient and the clinic each see |
| `/demos/client-portal` | Pick the need and who is applying, send papers, sign and pay (a test, nothing is charged), see where the case is, then the firm's view |
| `/demos/instant-estimate` | Say what is moving, watch the van fill, stairs or lift and distance, hours and crew with reasons, hold a date. Rules in `estimate.js`, packing in `pack.js` |

## Build

- `npm run build` first runs `scripts/check-css.mjs` (unbalanced braces fail the build).
- `vite.config.js` fills the title and share tags in `index.html` from `data.js`, and writes `robots.txt` and `sitemap.xml`. The sitemap lists the fixed routes there plus every `to` in `work.js`. **A new page must be added to `routes` in that file.**
- Production builds add the Vercel Web Analytics script. Events sent today: `cta_click`, `talk_click`, `flow_start`, `flow_submit` (`src/analytics.js`).
- `vercel.json`: the `/api/lead` rewrite, the single-page rewrite, cache headers.

## Tests

Playwright scripts, run by hand. Build first. Each serves the built site itself on a free port. Set `PW` (path to `playwright-core`) and `CHROME` (browser path) if the defaults in the file do not exist on your machine.

| Command | Checks |
|---|---|
| `node tests/shots.cjs <outDir> home projects` | Pictures at laptop and phone. Fails on page errors, sideways scroll and dead links; prints cut and small text. `home` is `/`, `page@name` names the pictures. `SIZES`, `MAX`, `WAIT` |
| `node tests/start.cjs <outDir>` | `/start` and `/contact`: the exact payload, hot and other leads, failed send, mistakes, back, double send, bot. The send is answered locally |
| `node tests/service.cjs` | The three service pages and About: every link, keyboard, questions, reduced motion, `/software#servers` |
| `node tests/work.cjs` | `/projects`, reels and case pages. Uses installed Chrome, which plays the reels |
| `node tests/demo-clinic.cjs <outDir>` | The clinic data and the whole flow. `COVER=1` remakes its work picture |
| `node tests/demo-estimate.cjs <outDir>` | The estimate rules, then the flow on phone and laptop. `RULES=1` needs no browser |
| `node tests/demo-portal.cjs <outDir>` | The whole portal as a phone, laptop and keyboard visitor |

## Not on the site

No prices, testimonials, client names, result numbers or CV. There are no slots for them in the code.
