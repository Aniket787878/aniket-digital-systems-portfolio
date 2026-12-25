/* What each case page says beyond its entry in work.js. Every fact here comes
   from the project's earlier written record; a demo says nobody uses it yet.

   hours    the stretch of the day the page sits in (useSky)
   screen   the real screen, [url, w, h] with `small` for a phone, or
            `drawn` when there is no light screen to show
   moments  [heading of up to 6 words, drawn piece]
   facts    who uses it, what it replaced, what a person still decides */
import * as M from './Moments.jsx'

const cut = (name, w, h) => [`/work/tile-${name}.webp`, w, h]

export const cases = {
  'therapist-pwa': {
    hours: [10.67, 12],
    screen: cut('clinic-main', 1600, 1020), small: cut('clinic-main-s', 465, 750),
    alt: 'The overview of the clinic staff app: the next session, today’s list and what is waiting, with made-up names.',
    moments: [['See what is waiting for you.', M.Waiting], ['The note is drafted for you.', M.Draft], ['The team’s day, side by side.', M.Team]],
    facts: ['A mental-health clinic with 11 therapists.', 'A calendar, a spreadsheet and notes from memory.', 'Every draft note, checked before it is saved.'],
    stack: ['React 19', 'Vite', 'TanStack Router & Query', 'Zustand', 'Radix UI', 'Tailwind CSS v4', 'PWA, installable + web push', 'Node data service', 'PostgreSQL', 'Vercel serverless', 'Oracle Cloud VM', 'n8n', 'Google Calendar / Meet', 'MSG91 (WhatsApp)', 'Google Gemini', 'IndexedDB (offline chunk queue)']
  },
  'bill-tracker': {
    hours: [16, 17.3], dusk: true,
    screen: cut('bill-main', 1800, 743), small: cut('bill-main-s', 665, 930),
    alt: 'The bill tracker overview, filled with made-up bills: the month’s total, a row for each part of the business and what needs attention.',
    moments: [['Forward a bill. It is read.', M.Read], ['Sorted in a few taps.', M.Sort], ['See what renews next.', M.Renewals]],
    facts: ['One business owner. It is private.', 'Opening each bill and typing the numbers later.', 'A guessed amount is saved only after a tap.'],
    stack: ['Paperless-ngx', 'Python', 'JavaScript', 'PostgreSQL', 'Redis', 'Apache Tika', 'Gotenberg', 'nginx', 'Docker Compose'],
    credit: [{ label: 'Paperless-ngx', href: 'https://github.com/paperless-ngx/paperless-ngx', licence: 'GPL-3.0 licence' }]
  },
  'wellness-portal': {
    hours: [9, 10.5],
    screen: ['/work/wellness-portal.webp', 1176, 735], small: cut('wellness-main-s', 316, 388),
    alt: 'The operations screen of the portal demo: beds occupied and what needs attention, with invented people.',
    moments: [['Free beds, counted by wing.', M.FreeBeds], ['What needs your attention, first.', M.Attention], ['Money owed, by how late.', M.Owed]],
    facts: ['Nobody yet. It is at demo stage.', 'Nothing yet. Built to hold records and daily work.', 'Who gets which bed. Staff place each resident.'],
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'shadcn/ui', 'Docker Compose']
  },
  'shared-inbox': {
    hours: [12.5, 14],
    screen: cut('inbox-main', 1800, 1029), small: cut('inbox-main-s', 720, 960),
    alt: 'The shared inbox: a list of made-up enquiries, the open conversation and the client’s details.',
    moments: [['Three channels, one list.', M.Channels], ['Notes the client never sees.', M.TeamNote], ['From enquiry to client, tracked.', M.Stages]],
    facts: ['Nobody yet. A demo for service businesses.', 'Built to replace enquiries on one personal phone.', 'Every reply, and who takes it next.'],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Drizzle ORM', 'libSQL / SQLite (Turso in production)', 'React Server Components', 'Vercel']
  },
  'consent-signer': {
    hours: [14, 15.5],
    screen: cut('consent-main', 1680, 912), small: cut('consent-s', 950, 344),
    alt: 'The signing screen of the consent signer: a made-up signature drawn in the box, and the button to sign.',
    moments: [['Start from a ready template.', M.Template], ['Each signer gets a private link.', M.SignLink], ['Anyone can check it is genuine.', M.Seal]],
    facts: ['Nobody yet. A demo for clinics, studios, agencies.', 'Built to replace signing that needs an account.', 'What the form says, and whether to sign.'],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Drizzle ORM', 'libSQL / SQLite (Turso in production)', 'pdf-lib', 'Web Crypto, SHA-256', 'Vercel']
  },
  'appointment-desk': {
    hours: [20, 26.5],
    /* the sun and moon stay out at the edge, so white text never crosses them */
    sun: [[0.985, 0.1], [0.985, 0.1]],
    drawn: M.DeskChat,
    moments: [['It offers times that are free.', M.Slots], ['Emergencies get a fixed reply.', M.Emergency]],
    facts: ['Nobody yet. A demo for a made-up clinic.', 'Built to take the repeat questions at the desk.', 'Anything clinical. It goes to the team.'],
    stack: ['n8n', 'n8n Chat', 'Google Gemini', 'Google Calendar', 'Google Sheets'],
    credit: [{ label: 'n8n template 3694 by Luciano Gutierrez', href: 'https://n8n.io/workflows/3694', licence: 'MIT licence' }]
  }
}
