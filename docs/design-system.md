# Design system: "Dusk"

Adopted 2026-09-27. Derived from getstage.co, the reference Aniket approved
twice (PRs #14, #15), rebuilt in his own saffron (bhagwa) brand instead of
Stage's lavender. Shared by the site (`src/`) and the films (`remotion/`),
so a video and the page it sits on read as one product.

## One light (2026-12-25)

The look of the work-first pages (home, `/projects`, `/about`); spec in
`docs/work/work-first/spec.md`. Where it differs from what follows, it wins.

- Near-black ground and the saffron stream.
- One moving thing per screen.
- No glow on cards.
- Saffron only on the main button, the selected tab and the one serif word.
- Big, readable, full-colour pictures with short captions.
- Polished, calm, premium. Never a wall of cards or tags.

## Whose taste this is

Not one app website copied. The system is built from how Aniket works and
what he has approved:

- **His medium is systems, so the site shows mechanisms.** Flows that draw
  themselves, steps that advance, screens that zoom to the part that matters.
  (His own n8n canvases are the visual root of the FlowGraph.)
- **He proves, he does not claim** ("never invent content"), so the real
  product screens carry the page, the way Paco Coursey's portfolio lets the
  products be the evidence.
- **Motion with a purpose**, in the spirit of Cyd Stumpel's and Emil
  Kowalski's work: every animation guides the eye to the next piece of proof.
- **One camera take** (the Codrops "scroll-driven world" idea): the page reads
  as a single continuous move from the dusk sky, down through the work, into
  the product screens and back out to dusk at the close.
- **Identity:** saffron (bhagwa) dusk over Himalayan ridges, a nod to flight
  and to where he works from.
- **Structure and polish** from getstage.co, which he approved twice.

## Principles

1. **Grounds.** The work-first pages stay on the near-black ground from top to
   bottom. Pages not yet redone alternate it with a warm light ground for the
   explaining bands.
2. **One family, light weights.** Inter, plus one accent word set in a serif
   (Instrument Serif italic 400, peach). Headings at 500, never bold; tight
   tracking does the work. Big type is calm, not loud.
3. **Saffron is punctuation.** The main button, the selected tab, the serif
   word. Never a full-bleed fill behind copy.
4. **Proof is the picture.** Real product films and schematics carry the
   visual weight; decoration only frames them.
5. **Motion explains.** Every animation shows a mechanism (a wire drawing,
   a step advancing, a count rising) or sets a scene (the dusk parallax).
   Nothing moves just to move. All of it respects reduced motion.
6. **No em dashes** in any visible copy. Use a colon, a comma or a full stop.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--night` | `#0b0b0c` | dark ground |
| `--night-2` | `#141416` | dark surfaces |
| `--paper` | `#f5f3ef` | light ground (warm off-white) |
| `--paper-2` | `#ebe7e1` | light surfaces, panels |
| `--ink-dark` | `#161412` | text on paper |
| `--muted-dark` | `#6d6862` | secondary text on paper |
| `--ink` | `#f2f0ed` | text on night |
| `--muted` | `#9a958f` | secondary text on night |
| `--accent` | `#f5871e` | saffron |
| `--accent-deep` | `#b8560a` | saffron text on paper (4.7:1) |
| `--peach` | `#ffc89a` | the serif accent word on night |
| `--accent-tint` | `#fbe6d2` | saffron panels on paper |
| Dusk gradient | `#0b0b0c → #1d1109 → #5a2a0c → #c8661c → #f7a55a` | hero sky, top to horizon |

Type scale (Inter): display 72/1.0/-0.05em/500 · h2 48/1.05/-0.045em/500 ·
h3 24/1.2/-0.03em/500 · body 17/1.6 · small 14 · label 13/500.

Radii: 999 (pills) · 24 (panels) · 16 (cards) · 12 (media).

## Components

- **Floating pill nav**: dark, centred, logo mark, links, saffron "Get started".
- **Pill label**: icon + word, tinted background, above section headings on the
  two-ground pages. `/about` goes without.
- **Tick list**: saffron filled circle with a white check.
- **Panel**: a soft saffron-tinted rounded field with a white (or night) card
  floating on it, holding a film, a schematic or a flow.
- **Step list**: numbered steps; the active one is filled saffron, with a
  progress line down the side.

## Motion

- Ease: `cubic-bezier(0.22, 1, 0.36, 1)`; durations 0.6 to 0.9s.
- Home hero: the stage. The headline beside real work in a large frame, type
  tabs under it, the saffron stream behind.
- Flow: wires draw (stroke-dashoffset) and pulses travel along them.
- Numbers count up once in view.
