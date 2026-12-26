/* Every piece of work on the site, in page order. Used by /projects, the case
   pages, the service pages and the sitemap.

   type    'software' | 'websites' | 'reels'
   status  the truth label. Say when the business or the data is made up.
   use     true only for something real people use today
   media   { kind: 'image' | 'video', src, poster, alt, w, h }
   tile    /projects only: the part of the screen that matters, [src, w, h],
           with `small` the same for a phone. Without them `media` is shown.
   phone   a demo's own phone screen, up to 600px wide, where the laptop one
           is too small to read (scripts/render-demo-phones.cjs)
   ar      /projects only: the shape of the frame, when not the picture's own
   to      the page the piece opens. A reel has none: it plays in place.

   No client or brand names. Never add event photos or wedding pictures. This
   repo is public, so hiding a file is not enough. */

const image = (src, alt, w, h) => ({ kind: 'image', src, alt, w, h })
const reel = (slug, alt) => ({ kind: 'video', src: `/work/${slug}.mp4`, poster: `/work/${slug}.webp`, alt, w: 720, h: 1280 })
const cut = (name, w, h) => [`/work/tile-${name}.webp`, w, h]

export const work = [
  {
    id: 'therapist-pwa', type: 'software', areas: ['software', 'ai'], use: true,
    title: 'Clinic staff app', line: 'The whole clinic day on one screen.', status: 'In daily use. Made-up data.',
    media: image('/work/clinic-app.webp', 'The overview of the clinic staff app: the next session, today’s list and what is waiting, with made-up names.', 1920, 1200),
    tile: cut('clinic', 1580, 872), small: cut('clinic-s', 540, 444),
    to: '/projects/therapist-pwa'
  },
  {
    id: 'bill-tracker', type: 'software', areas: ['software', 'ai'], use: true,
    title: 'Bill tracker', line: 'Forward a bill. It is read, sorted and added up.', status: 'In use. Made-up bills.',
    media: image('/work/bill-tracker.webp', 'The bill tracker dashboard, filled with made-up bills.', 1440, 900),
    tile: cut('bill', 1460, 901), small: cut('bill-s', 660, 535),
    to: '/projects/bill-tracker'
  },
  {
    id: 'reel-old-tapes', type: 'reels', areas: [], use: true,
    title: 'Question the old tapes', line: '', status: 'Reel for a coach.',
    media: reel('reel-old-tapes', 'A reel: a man sits and talks, a drawn cassette above him, with captions on screen.')
  },
  {
    id: 'reel-change-who-i-am', type: 'reels', areas: [], use: true,
    title: 'Change who I am', line: '', status: 'Reel for a coach.',
    media: reel('reel-change-who-i-am', 'A reel: a man stands and talks, a drawn open book above him, with captions on screen.')
  },
  {
    id: 'clinic-booking', type: 'websites', areas: ['websites'], use: false,
    title: 'Clinic website', line: 'Three questions, then the right free time.', status: 'Demo. Made-up clinic.',
    media: image('/work/demo-clinic.webp', 'The clinic website demo: free appointment times that match the visitor’s answers.', 1920, 1200),
    phone: ['/work/demo-clinic-s.webp', 780, 832],
    to: '/demos/clinic-booking'
  },
  {
    id: 'wellness-portal', type: 'software', areas: ['software'], use: false,
    title: 'Wellness centre portal', line: 'Beds, medicines, rota and invoices.', status: 'Demo stage. Made-up data.',
    media: image('/work/wellness-portal.webp', 'The operations screen of the portal: beds occupied and what needs attention, with invented people.', 1176, 735),
    tile: cut('wellness', 1130, 505), small: cut('wellness-s', 316, 388),
    to: '/projects/wellness-portal'
  },
  {
    id: 'client-portal', type: 'websites', areas: ['websites', 'ai'], use: false,
    title: 'Client portal', line: 'Clients see what is missing, and send it by phone.', status: 'Demo. Made-up firm.',
    media: image('/work/demo-portal.webp', 'The client portal demo: a checklist of papers beside a paper being read.', 1920, 1200),
    phone: ['/work/demo-portal-s.webp', 780, 832],
    to: '/demos/client-portal'
  },
  {
    id: 'instant-estimate', type: 'websites', areas: ['websites'], use: false,
    title: 'Instant estimate', line: 'Pick the things. See the van, the crew and the hours.', status: 'Demo. Made-up firm.',
    media: image('/work/demo-estimate.webp', 'The instant estimate demo: a van filling up as items are added.', 1920, 1200),
    phone: ['/work/demo-estimate-s.webp', 780, 696],
    to: '/demos/instant-estimate'
  },
  {
    id: 'shared-inbox', type: 'software', areas: ['software'], use: false,
    title: 'Shared inbox', line: 'WhatsApp, email and website messages in one list.', status: 'Working demo. Made-up enquiries.',
    media: image('/showcase/software/inbox-2048.webp', 'The shared inbox, with made-up enquiries from WhatsApp, email and the website.', 2048, 1280),
    tile: cut('inbox', 720, 568),
    to: '/projects/shared-inbox'
  },
  {
    id: 'consent-signer', type: 'software', areas: ['software'], use: false,
    title: 'Consent signer', line: 'Signed on a phone, sealed and checkable.', status: 'Working demo. Made-up clinic.',
    media: image('/work/tile-consent.webp', 'The signing page of the consent signer, with a made-up signature drawn in the box.', 1520, 950),
    small: cut('consent-s', 950, 344),
    to: '/projects/consent-signer'
  },
  {
    id: 'appointment-desk', type: 'software', areas: ['ai'], use: false,
    title: 'AI front desk', line: 'Answers, books, and hands over to a person.', status: 'Working demo. Made-up clinic.',
    media: image('/work/tile-desk.webp', 'A drawn chat: free times are offered, and a question about a swollen knee is passed to a person.', 1920, 1200),
    small: cut('desk-s', 1000, 1000), ar: 2,
    to: '/projects/appointment-desk'
  }
]

export const workTypes = [
  { id: 'software', label: 'Software' },
  { id: 'websites', label: 'Websites' },
  { id: 'reels', label: 'Reels' }
]
