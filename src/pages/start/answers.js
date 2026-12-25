/* The six questions of /start, and how the answers are put into words for
   the lead. No JSX here. */

export const NEEDS = [
  ['system', 'One system to run the business'],
  ['ai', 'AI for repeat work'],
  ['website', 'A website'],
  ['server', 'My server looked after'],
  ['unsure', 'Not sure']
]
/* The receiver knows three services. A server or "not sure" is filed as
   software, and the message says what was really picked. */
const SERVICE = { system: 'software', ai: 'ai', website: 'websites', server: 'software', unsure: 'software' }
export const serviceFor = (need) => SERVICE[need] || 'software'

export const MESSY = [
  'Spreadsheets nobody trusts',
  'Work lost in WhatsApp',
  'Paper forms',
  'Apps that do not talk',
  'Clients have nowhere to log in',
  'Reports made by hand',
  'Payments chased by hand'
]

export const TEAMS = ['Just me', '2 to 5', '6 to 15', '16 to 50', 'More than 50'].map((t) => [t, t])

export const WHENS = [
  ['asap', 'As soon as possible'],
  ['month', 'Within a month'],
  ['quarter', 'In 1 to 3 months'],
  ['open', 'No fixed date']
]

export const MONEY = [
  ['set', 'Yes, it is set'],
  ['month', 'I can agree it this month'],
  ['compare', 'I am comparing quotes'],
  ['none', 'Not yet']
]

export const EMPTY = {
  need: '', messy: [], words: '', team: '', when: '', money: '', amount: '',
  name: '', email: '', company: '', phone: ''
}

export const labelOf = (options, value) => options.find(([v]) => v === value)?.[1] || ''

/* The messy points in the order the questions list them. */
export const picked = (a) => MESSY.filter((m) => a.messy.includes(m))

/* Every answer in words: the lead's message, and the body of the email or
   WhatsApp message offered when the send fails. */
export function inWords(a, phone, from) {
  return [
    ['What they need', labelOf(NEEDS, a.need)],
    ['Messy today', picked(a).join('; ')],
    ['In their words', a.words.trim()],
    ['People on the team', a.team],
    ['Needed', labelOf(WHENS, a.when)],
    ['Money set aside', labelOf(MONEY, a.money)],
    ['Rough amount', a.amount.trim()],
    ['WhatsApp', phone],
    ['Came from', from && `the ${from} page`]
  ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n')
}
