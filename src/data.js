/* Site facts and copy used on more than one page. Work lives in work.js.
   House rules: no prices, no client or brand names, no invented numbers. */

export const site = {
  name: 'Aniket',
  /* The site's public origin, no trailing slash. vite.config.js reads it for
     the share tags, robots.txt and sitemap.xml, useCanonical.js for the
     canonical link. */
  origin: 'https://aniket-portfolio-six-bice.vercel.app',
  description:
    'One system for your whole business: website, bookings, records, invoices and AI, built around your day and watched all night.',
  email: 'aniket.html@gmail.com',
  whatsapp: '+91 9136582842', // digits are stripped in whatsapp.js
  github: 'https://github.com/Aniket787878',
  location: 'India, working worldwide.'
}

export const seo = {
  title: 'Your whole business, in one system · Aniket',
  description: `${site.description} Get a free one-page plan within 24 hours.`,
  ogTitle: 'Your whole business, in one system.',
  ogImage: '/og-day.png',
  ogImageAlt: 'Your whole business, in one system. By Aniket.'
}

/* The one action on every page. */
export const plan = {
  path: '/start',
  label: 'Get my one-page plan',
  short: 'Get my plan',
  promise: 'Free, within 24 hours.'
}

/* Promises shown beside the closing button. */
export const vows = ['Late? You don’t pay the second half.', 'You own everything.']

export const services = [
  { slug: 'websites', path: '/websites', name: 'Websites', promise: 'Websites that take the booking, the papers or the enquiry, and pass it to your team complete.' },
  { slug: 'software', path: '/software', name: 'Software', promise: 'One system for the calendar, the records, the bills and the team.' },
  { slug: 'ai', path: '/ai', name: 'AI', promise: 'AI that drafts, reads and answers, with a person checking what matters.' }
]

/* The opening line in the visitor's own chat window, one per place, so the
   first message says which part of the site did the convincing. */
export const whatsappPrefill = {
  hero: 'Hi Aniket, I saw your site. Can we talk about how my business runs?',
  close: 'Hi Aniket, I would like to tell you how our day runs.',
  footer: 'Hi Aniket, a quick question about your work.',
  contact: 'Hi Aniket, I would like to talk about a project.',
  websites: 'Hi Aniket, I saw your websites page. I would like a website for my business.',
  software: 'Hi Aniket, I saw your software page. I would like to talk about a system for my business.',
  ai: 'Hi Aniket, I saw your AI page. I would like to talk about using AI in my business.'
}
