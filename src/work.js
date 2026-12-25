import { concepts } from './concepts/registry.js'
import { COVER_V } from './data.js'

/*
  The one list of work shown on the home stage, the home grid and /projects
  (docs/work/work-first/spec.md). Order here is the order on the page.

  { id, type, title, status, live, media, to, stage }
    type    one of `workTypes`; a type with no item shows no tab anywhere,
            so there is never an empty "Reels" or "Photos" tab.
    status  the short truth label under the title. Always say when the
            business or the data is made up.
    live    true only for something real people use today.
    media   { kind: 'image' | 'video' | 'compare', src, alt, w, h, focus }
            video adds `poster`; compare adds `before` (src is the after).
            `focus` is a CSS object-position.
    to      the page the tile opens.
    stage   true: the piece the home stage shows for its type (one each).

  The home grid is `HOME` at the end of this file. It never repeats a
  stage piece: the stage sits right above it.

  Never add another person's work, name, face or screens to this public
  repo before they have agreed to it in writing. Hiding it is not enough:
  anything committed here can be read by anyone.
*/
export const workTypes = [
  { id: 'software', label: 'Software' },
  { id: 'websites', label: 'Websites' },
  { id: 'reels', label: 'Reels' },
  { id: 'photos', label: 'Photos' }
]

const image = (src, alt, w, h, focus = '0 0') => ({ kind: 'image', src, alt, w, h, focus })

const conceptWork = concepts.map((c) => ({
  id: c.slug,
  type: 'websites',
  title: c.name,
  status: 'Concept · made-up business',
  live: false,
  media: image(`/showcase/websites/${c.slug}-hero.webp`, `The home page of ${c.name}, a concept website for a made-up business.`, 1440, 900),
  to: `/concepts/${c.slug}`,
  stage: c.slug === 'ekam'
}))

export const work = [
  {
    id: 'bill-tracker',
    type: 'software',
    title: 'Bill Tracker',
    status: 'In use · made-up bills',
    live: true,
    media: image('/work/bill-tracker.webp', 'The bill tracker dashboard, filled with made-up bills.', 1440, 900),
    to: '/projects/bill-tracker',
    stage: true
  },
  {
    id: 'therapist-pwa',
    type: 'software',
    title: 'Clinic Staff App',
    status: 'In daily use · illustrated',
    live: true,
    media: image(`/covers/therapist-pwa.png${COVER_V}`, 'Illustration with no client data: a recorded session becomes a draft note, and the therapist approves it.', 1600, 900, '50% 50%'),
    to: '/projects/therapist-pwa'
  },
  {
    id: 'shared-inbox',
    type: 'software',
    title: 'Shared Inbox CRM',
    status: 'Working demo · made-up enquiries',
    live: false,
    media: image('/showcase/software/inbox-2048.webp', 'The shared inbox demo, with made-up enquiries from WhatsApp, email and the website.', 2048, 1280),
    to: '/projects/shared-inbox'
  },
  {
    id: 'consent-signer',
    type: 'software',
    title: 'Consent & Contract Signer',
    status: 'Working demo · made-up clinic',
    live: false,
    media: image('/walkthroughs/consent-signer/02.png', 'The consent signer demo, starting from a ready template.', 2880, 1800),
    to: '/projects/consent-signer'
  },
  {
    id: 'appointment-desk',
    type: 'software',
    title: 'AI Front Desk',
    status: 'Working demo · made-up clinic',
    live: false,
    media: image(`/covers/appointment-desk.png${COVER_V}`, 'A patient asks for an appointment in the chat and the assistant books it.', 1600, 900, '50% 50%'),
    to: '/projects/appointment-desk'
  },
  {
    id: 'care-journey',
    type: 'software',
    title: 'Care Journey Platform',
    status: 'Pre-launch · illustrated',
    live: false,
    media: image(`/covers/care-journey.png${COVER_V}`, 'Illustration with no client data: nobody pays until a clinician says yes.', 1600, 900, '50% 50%'),
    to: '/projects/care-journey'
  },
  {
    id: 'lead-research',
    type: 'software',
    title: 'Lead Research Tool',
    status: 'Working demo · made-up firms',
    live: false,
    media: image(`/covers/lead-research.png${COVER_V}`, 'Paste a website and get a scored lead.', 1600, 900, '50% 50%'),
    to: '/projects/lead-research'
  },
  ...conceptWork
]

/* Only the types that have something to show, in tab order. */
export const activeTypes = workTypes.filter((t) => work.some((w) => w.type === t.id))
const HOME = ['therapist-pwa', 'aura', 'shared-inbox', 'kinetic', 'meridian']
export const homeWork = HOME.map((id) => work.find((w) => w.id === id)).filter(Boolean)
export const stagePieces = activeTypes.map((t) => work.find((w) => w.type === t.id && w.stage) || work.find((w) => w.type === t.id))
