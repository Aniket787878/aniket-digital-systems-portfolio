# 05 — ICP & Positioning

## Contents

- Decision (current — 2026-09-30)
- Superseded (2026-09-27)
- Superseded (2026-09-13)
- History — the 2026-08-25 decision (superseded)
- Decision (locked)
- Decision framework — kept
- Scores
- Positioning statement (2026-08-25, no longer live)
- Next steps now the ICP is locked

**Status: REPOSITIONED (2026-09-30).** Supersedes the 2026-09-27 decision below
(result-led, automation only), which itself superseded 2026-09-13 ("complete
production systems, built solo"). All are kept for history.

## Decision (current — 2026-09-30)

**One site, three service areas: websites, software, AI.**

Aniket's point: the site only showed software and automation, which undersold
what he does. He builds websites, and wants AI work (including consultancy) to
stand as its own offer. Options weighed: two sites (websites + software, and an
AI consultancy), three sites, or one portfolio naming three areas.

**Chosen: one site, one brand, three doors.** Each area gets its own page
(`/websites`, `/software`, `/ai`) with its own offers, prices, proof and FAQ, so
outreach links go straight to the page for that buyer. The home page names all
three and opens each.

Why not separate sites (yet):

- **The proof crosses the areas.** The clinic platform is software with AI in it;
  the care platform is a public site, software and automations. Split across
  sites, each would look thinner. "The AI built into working software" is the
  difference from a prompt-only AI consultant.
- **Proof is scarce.** No testimonials, no case-study numbers, no branded domain
  yet. Three sites would mean three empty testimonial slots.
- **Jobs need one link.** A hiring manager wants a single URL with the full range.
- **Upkeep.** Each site carries a design system, rendered films and a lead
  pipeline; the time is better spent on outreach.
- **The price-tier risk is handled on one site.** A ₹25k website beside a ₹3L
  build can cheapen the build; each area's prices live only on its own page.

**Revisit a separate AI site** once there are 2-3 AI engagements with real
numbers, or if the AI buyer turns out to be a different company size. Lifting
`/ai` out to its own domain is then a small job.

**Proof rule, unchanged and restated:** no invented case studies. New proof for
the websites and AI areas comes from real demo builds, labelled as demos on
every card, the way the three working tools already are (next PR: a sample
business website with an AI assistant, and an n8n AI enquiry workflow).

- **Headline (hero, title, OG):** "Websites that bring the work in." /
  "Software and AI that run the rest."
- **Support line:** "Websites, custom software and AI workflows for clinics,
  studios, agencies and growing teams. Built as one system, live in weeks."
- **Buyers:** still service businesses broadly. The clinic system is the proof,
  not the market. The no-solo-framing rule below still holds.
- Copy lives in `site.headline`, `site.subtitle`, `site.tagline`, `seo` and
  `services` in `src/data.js`; `public/og.png` is re-rendered from
  `site.headline` by `scripts/render-og.mjs`.

---

## Superseded (2026-09-27)

**Service businesses broadly, a result-led headline, no solo framing.**

- **Headline (hero, title, OG):** "Enquiries answered. Bookings confirmed." /
  "Follow-ups sent. Without anyone typing."
- **Support line:** "Custom systems and automations for clinics, studios, agencies
  and growing teams, live in weeks."
- **Proof:** "An 11-therapist clinic already runs its day on one." The clinic system
  is the evidence, not the market.
- **Retired everywhere on the site:** "Solo", "one person", "by one person", "sole
  designer", "the person who builds it", "not a team to manage" and any
  solo-versus-agency comparison. Lead with the result the buyer gets, not with how
  many people built it.
- The copy lives in `site.headline`, `site.subtitle`, `site.tagline`, `site.heroProof`
  and `seo` in `src/data.js`; `public/og.png` is rendered from `site.headline` by
  `scripts/render-og.mjs`.

---

## Superseded (2026-09-13)
**Status: REPOSITIONED (2026-09-13).** Supersedes the 2026-08-25 "sell narrow to
service businesses" lock, which is kept below under *History*. The trigger was not
the scheduled 60-day review — it was reweighting two flagship builds the old
decision undervalued.

### Decision (2026-09-13, superseded 2026-09-27)

**Sell the proof: complete production systems, built solo.**

**Headline promise**
> I build complete production systems end to end — site, app, payments, backend, AI,
> infrastructure — for founders who need the whole thing built by one person, not a
> team to manage.

**Buyer:** a founder or business that needs a real system built and does not want to
hire and manage a team of four to get it. Client work *and* jobs are served by the
same story — "ships production full-stack systems solo" is exactly what a hiring
manager wants to read too.

**Breadth is still shown as capability range lower on the page, never as the
headline** — the rule from the old decision survives. What changes is that the
headline is now the builder identity backed by proof, not a service niche.

### Why this supersedes "sell narrow"

The old decision optimized for the warmest, easiest buyer (wellness clinics Aniket
already knew) and framed him as booking/intake automation for service businesses. It
was made before weighting what he has actually shipped:

- **Care Journey Platform** — a full online clinical care platform (12-week IOP): ten-stage patient
  journey, gated curriculum engine, signed-URL video, four role-scoped portals, a
  query-layer privacy boundary, Razorpay + Cal.com + n8n, deployed to Cloudflare
  Workers over a Tailscale tunnel to self-hosted Postgres. Next.js 16 / React 19 /
  Drizzle / Better-Auth.
- **Clinic staff app (practice-management PWA)** — a clinic's entire operational loop: offline
  PWA, session recording → transcription → AI clinical notes, HMAC-verified
  payments, a per-person capability system, 750+ clients across 11 therapists.

Two shipped, hard, full-stack systems is not a service list — it is proof. That
flips "I build everything" from the generalist trap (weak, competes on price against
a global pool) to a rare capability (one person ships the whole stack to
production). Aniket also explicitly does **not** want to be positioned as
clinic/studio-adjacent, and finds the booking/automation framing too small for what
he builds.

**What the old logic still gets right:** don't lead with a generic service list —
that genuinely does lose on price. The escape hatch is proof. Lead with the two
platforms; let the capability range (automation, dashboards, portals, growth) sit
under it.

### Open follow-through from this reposition

- [ ] Rebuild `heroProof` + the `projects` array around the Care Journey Platform and the clinic
      platform once client confidentiality is cleared (see below).
- [ ] Reconcile the rest of the page (capabilities blurbs, package framing, FAQ)
      so it stops reading as "automation freelancer for small service businesses."
- [ ] Confidentiality: the Care Journey Platform is a branded product for a paying client; the clinic
      platform holds real PHI. Public case studies describe architecture and
      capabilities only — no real client names, no live URLs/credentials, no
      screenshots of client records.

---

## History — the 2026-08-25 decision (superseded)

**Status: DECIDED (locked 2026-08-25).** Review on **2026-10-24** (60 days).
Previous status was "OPEN QUESTION" — the decision below replaces it.

## Decision (locked)

**Sell narrow, deliver broad.**

**Headline promise**
> AI + operations automation for service businesses that run on bookings, client
> intake, follow-ups and team coordination.

**Buyer:** owner/operator of a service business — clinics, studios, agencies,
consultancies — in India. Busy, non-technical, drowning in WhatsApp + Google Sheets
+ manual copy-paste.

**Breadth** (websites, CRM, dashboards, PWA, GMB, data) is shown as **capability
range lower on the page** — never as the headline promise.

Banned from all copy: "I help businesses with automation" and any variant that
names neither who nor what outcome.

### Why narrow

Generalist automation positioning competes on price against a global pool, and
loses. Niched positioning commands 2-3x pricing. Observed in the Indian n8n market:

| Positioning | Typical quote |
|---|---|
| Niched (names an industry + workflow) | ₹80k – ₹2.5L |
| Generic "automation setup" | ₹25k – ₹60k |

Same delivery work. The difference is whether the buyer reads the offer as *their
problem* or as *a service category*.

### Why NOT wellness-only

Wellness clinics were this doc's old default (candidate A, and still the warmest
segment). Rejected as the *headline* for two reasons:

1. Aniket wants a wider net than one vertical supports.
2. The four existing case studies generalise. Booking, consent/intake, team ops and
   AI intake are workflow shapes, not wellness features — they map to any service
   business that runs on bookings, intake, follow-ups and coordination.

Wellness stays the warmest **entry point** for outreach (best intros, best domain
fluency). It is a targeting decision, not the positioning.

### What breadth is still sold, and where

| Sold | Where it appears | Never |
|---|---|---|
| Bookings, intake, follow-ups, team coordination | Hero, headline promise, opener | — |
| Digital systems (internal tools, dashboards, portals, CRM) | Capability range, lower on home | Hero |
| Web & apps (sites, landing pages, PWA) | Capability range, lower on home | Hero |
| AI & automation (n8n + Claude) | Capability range + case studies | — |
| Growth systems (lead capture, follow-up, GMB, reporting) | Capability range, lower on home | Hero |

Source of truth for that list is the `capabilities` export in `src/data.js`.
The rule: a visitor should read the automation promise first and discover the range
second. Never reorder that.

### Review trigger

- **Review date: 2026-10-24** (60 days from lock).
- **Revisit early if cold reply rate is <5%** — that means the opener or the ICP is
  off. Diagnose in that order: opener first (cheaper to change), ICP second.
- Reply rate >10% → double down, narrow further within the winning segment.

## Decision framework — kept

Score each candidate 1-5 on:

1. **Domain fluency** — how well do you understand their workflows?
2. **Warm intro path** — can you reach them via someone you know?
3. **Willingness to pay** — do they buy this kind of thing already?
4. **Case study fit** — do your existing projects (booking, consent, team ops) map?
5. **Reachability** — can you find 200 of them on LinkedIn / directories?

## Scores

| # | Candidate | Domain fluency | Warm intro | Willingness to pay | Case study fit | Reachability | Total |
|---|---|---|---|---|---|---|---|
| **E** | **Service businesses on bookings / intake / follow-ups / team coordination (clinics, studios, agencies, consultancies — India)** | **4** | **4** | **4** | **5** | **5** | **22** ✅ **CHOSEN** |
| A | Wellness clinics / therapists / studios (India-first) | 5 | 5 | 3 | 5 | 4 | 22 |
| D | Solo consultants / coaches | 4 | 4 | 2 | 4 | 5 | 19 |
| B | Small marketing / creative agencies | 3 | 3 | 4 | 2 | 5 | 17 |
| C | D2C e-commerce brands | 2 | 2 | 5 | 2 | 4 | 15 |

**How E is scored** (it is a union of A, B and D, so scores are derived, not new
evidence): fluency 4 — the workflow layer is identical across these businesses even
where the industry is less familiar than wellness. Warm intro 4 — wellness intros
still warmest, wider net includes colder segments. Willingness to pay 4 — agencies
and consultancies lift the price-sensitive clinic average. Case study fit 5 — the
criterion *is* booking/intake/follow-up/team-ops. Reachability 5 — union of all
channels.

E ties A on score against a much larger pool, and carries the pricing advantage of a
named workflow. That is the case for E over A.

### Original candidate notes (kept for the 60-day review)

- **A — Wellness clinics/therapists/studios:** the clinic platform is exactly this;
  existing network; price-sensitive but real; projects came from this world;
  reachable via JustDial, Practo, Instagram, local groups.
- **B — Small marketing/creative agencies:** resell your work at markup; existing
  projects don't map; LinkedIn goldmine.
- **C — D2C e-commerce brands:** ROI easy to prove, but weakest fluency and fit.
- **D — Solo consultants/coaches:** natural expansion, small budgets.

## Positioning statement (2026-08-25, no longer live)

_Superseded 2026-09-27: the live line is the result-led headline and tagline in
the current decision at the top of this doc._

> I build AI and operations automation for service businesses — clinics, studios,
> agencies and consultancies — so bookings, client intake, follow-ups and team
> coordination stop running on WhatsApp threads and manual copy-paste.

This was `site.tagline` in `src/data.js` at the time. The tagline still lives
there; change it there, not in a component.

## Next steps now the ICP is locked

- [x] Rewrite `site.tagline` in `data.js` to name the ICP + outcome
- [x] Rewrite `data.js` project summaries in ICP language
- [x] Add `capabilities` export so breadth has a home below the hero
- [ ] Wire hero subhead + CTA line on `HomePage.jsx` to the locked promise
- [ ] Draft ICP-specific opener template (see `03-client-landing-engine.md`)
- [ ] Build the 200-prospect target list — start with wellness (warmest), then
      studios, then agencies/consultancies
- [ ] Log reply rate against the <5% / >10% triggers above
