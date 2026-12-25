/* Everything made up: one client, one firm with no name, five other cases.
   Dates are worked out from today, so the sample papers never go stale. */

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const now = new Date()
export const TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate())
const Y = TODAY.getFullYear()
const M = TODAY.getMonth()

export const short = (d) => `${d.getDate()} ${MON[d.getMonth()]}`
export const long = (d) => `${short(d)} ${d.getFullYear()}`
const plus = (days) => new Date(Y, M, TODAY.getDate() + days)

/* Weekends do not count. */
export function workdays(n) {
  const d = new Date(TODAY)
  while (n > 0) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) n -= 1
  }
  return d
}

const firstMondayOfSeptember = (year) => new Date(year, 8, 1 + ((8 - new Date(year, 8, 1).getDay()) % 7))

const visitFrom = plus(98)
const visitTo = plus(119)
const sameMonth = visitFrom.getMonth() === visitTo.getMonth()
const visitShort = `${sameMonth ? visitFrom.getDate() : short(visitFrom)} to ${long(visitTo)}`

export const facts = {
  passportExpiry: `14 Mar ${Y + 5}`,
  passportIssued: `15 Mar ${Y - 5}`,
  partnerExpiry: `2 Jul ${Y + 3}`,
  partnerIssued: `3 Jul ${Y - 7}`,
  statementFrom: new Date(Y, M - 1, 1),
  statementTo: new Date(Y, M, 0),
  letterDate: long(plus(-12)),
  courseStart: long(firstMondayOfSeptember(M < 6 ? Y : Y + 1)),
  visitFrom: long(visitFrom),
  visitTo: long(visitTo),
  visitShort
}

export const needs = [
  { id: 'work', label: 'Work visa' },
  { id: 'study', label: 'Study visa' },
  { id: 'visit', label: 'Family visit' }
]
export const whos = [
  { id: 'me', label: 'Just me' },
  { id: 'family', label: 'Me and my family' }
]
export const labelOf = (list, id) => list.find((x) => x.id === id)?.label

/* kind picks the drawing; checks are what gets read off the sheet:
   [key on the paper, label before reading, value after]. */
export const papers = {
  passport: {
    kind: 'passport', name: 'Passport page', shape: 'land',
    checks: [['name', 'Name', 'Name matches'], ['expiry', 'Expiry date', `Valid until ${facts.passportExpiry}`]]
  },
  bank: {
    kind: 'bank', name: 'Bank statement', shape: 'port',
    checks: [['name', 'Name', 'Name matches'], ['period', 'Statement date', `Dated ${long(facts.statementTo)}`], ['balance', 'Closing balance', 'Closing balance shown']]
  },
  photo: {
    kind: 'photo', name: 'Photo', shape: 'photo',
    checks: [['face', 'Face', 'Face is centred'], ['back', 'Background', 'Background is plain']]
  },
  job: {
    kind: 'job', name: 'Employment letter', shape: 'port',
    checks: [['name', 'Name', 'Name matches'], ['role', 'Job', 'Job: design engineer'], ['signed', 'Signature', 'Signed']]
  },
  leave: {
    kind: 'leave', name: 'Leave letter', shape: 'port',
    checks: [['name', 'Name', 'Name matches'], ['dates', 'Leave dates', `Leave ${visitShort}`], ['signed', 'Signature', 'Signed']]
  },
  admission: {
    kind: 'admission', name: 'Admission letter', shape: 'port',
    checks: [['name', 'Name', 'Name matches'], ['start', 'Start date', `Starts ${facts.courseStart}`], ['signed', 'Signature', 'Signed']]
  },
  invite: {
    kind: 'invite', name: 'Invitation letter', shape: 'port',
    checks: [['name', 'Name', 'Name matches'], ['dates', 'Visit dates', `Visit ${visitShort}`], ['signed', 'Signature', 'Signed']]
  },
  marriage: {
    kind: 'marriage', name: 'Marriage certificate', shape: 'port',
    checks: [['name', 'Names', 'Both names match'], ['date', 'Date', 'Married 12 Feb 2022']]
  },
  partner: {
    kind: 'partner', name: 'Partner’s passport', shape: 'land',
    checks: [['name', 'Name', 'Name: Tara Kapoor'], ['expiry', 'Expiry date', `Valid until ${facts.partnerExpiry}`]]
  }
}

const main = { work: 'job', study: 'admission', visit: 'invite' }

export function listFor(need, who) {
  if (!need || !who) return []
  const list = ['passport', 'bank', 'photo', main[need]]
  if (who === 'family') list.push('marriage', 'partner')
  else if (need === 'visit') list.push('leave')
  return list
}

export const lower = (id) => papers[id].name.charAt(0).toLowerCase() + papers[id].name.slice(1)
export const mainPaper = (need) => main[need] || 'job'

/* The other five cases on the firm's side. `days` = how long it has waited. */
export const others = [
  { name: 'Devika Rao', need: 'Study visa', on: 'us', what: 'check the admission letter', days: 2 },
  { name: 'Farhan Ali', need: 'Work visa', on: 'us', what: 'send the file to the visa office', days: 1 },
  { name: 'Nandini Kurup', need: 'Study visa', on: 'client', what: 'photo', days: 8 },
  { name: 'Lata Pillai', need: 'Family visit', on: 'client', what: 'bank statement', days: 5 },
  { name: 'Meera Kulkarni', need: 'Work visa', on: 'client', what: 'signature', days: 4 }
]
export const since = (days) => (days === 0 ? 'today' : short(plus(-days)))

/* One sentence about this visitor's case. The client's view and the firm's
   view both read it from here, so they cannot disagree. */
export function caseState(s) {
  const list = listFor(s.need, s.who)
  if (!list.length) return { on: 'client', what: 'answer two questions' }
  const reading = list.find((id) => s.st[id] === 'reading')
  if (reading) return { on: 'client', what: `sending the ${lower(reading)}` }
  const again = list.find((id) => s.st[id] === 'again')
  if (again) return { on: 'client', what: `send the ${lower(again)} again` }
  const next = list.find((id) => s.st[id] !== 'read')
  if (next) return { on: 'client', what: lower(next) }
  if (!s.signed) return { on: 'client', what: 'signature' }
  if (!s.paid) return { on: 'client', what: 'payment' }
  return { on: 'us', what: `check the ${lower(mainPaper(s.need))}` }
}

export const onLabel = { us: 'Waiting on us', client: 'Waiting on client' }

export const stateWord = { send: 'To send', reading: 'Reading', read: 'Read', again: 'Send again' }

/* Signature strokes, [[x, y], ...] each, as one SVG path. */
export const toPath = (strokes) => strokes
  .map((p) => `M${p[0][0]} ${p[0][1]}` + (p.length === 1 ? 'h.1' : p.slice(1).map(([x, y]) => `L${x} ${y}`).join('')))
  .join('')
