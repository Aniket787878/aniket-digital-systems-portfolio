/* The sample clinic. Everyone and every time here is made up. Times are
   fixed; the six days are worked out from today, so they never look stale. */

export const PEOPLE = [
  { id: 'kn', name: 'Kabir Nair', area: 'Sleep', line: 'Helps with trouble falling or staying asleep.' },
  { id: 'ld', name: 'Leela Dutta', area: 'Stress and mood', line: 'Helps with stress and low mood.' },
  { id: 'tb', name: 'Tara Bose', area: 'Back and joints', line: 'Helps with back and joint pain.' },
  { id: 'ir', name: 'Ishan Rao', area: 'Digestion', line: 'Helps with digestion and stomach trouble.' },
  { id: 'ms', name: 'Mira Sethi', area: 'Headaches', line: 'Helps with headaches.' }
]
export const person = (id) => PEOPLE.find((p) => p.id === id)
export const initials = (name) => name.split(' ').map((w) => w[0]).join('')

/* The first name in `who` is the main person for that trouble. */
export const TOPICS = [
  { id: 'sleep', label: 'Sleep', who: ['kn', 'ld'] },
  { id: 'stress', label: 'Stress or low mood', who: ['ld', 'kn'] },
  { id: 'back', label: 'Back or joints', who: ['tb'] },
  { id: 'head', label: 'Headaches', who: ['ms', 'tb'] },
  { id: 'gut', label: 'Digestion', who: ['ir'] },
  { id: 'unsure', label: 'Not sure', who: ['kn', 'ld', 'tb', 'ir', 'ms'] }
]
export const WHEN = [
  { id: 'am', label: 'Mornings', hint: 'Before 12' },
  { id: 'pm', label: 'Afternoons', hint: '12 to 7' },
  { id: 'eve', label: 'Evenings', hint: 'After 7' },
  { id: 'any', label: 'Any time', hint: 'All day' }
]
export const HOW = [
  { id: 'room', label: 'In person' },
  { id: 'video', label: 'Video' },
  { id: 'either', label: 'Either' }
]

/* Why the second person is shown for a trouble that is not their main one. */
export const ALSO = {
  'sleep ld': 'Stress and mood, when worry keeps you up.',
  'stress kn': 'Sleep, when stress keeps you up.',
  'head tb': 'Back and joints, if your neck is sore too.'
}

/* Free times per person: "day time+r (in person) or v (video)". */
const BOOK = {
  kn: ['16:30r 17:15r 18:00r 19:30v', '10:00v 17:15r', '9:30r 18:45v', '16:30v 19:15r', '11:15r 15:00r', '10:30v'],
  ld: ['17:00r 17:45r 18:30r', '9:15v 14:00v 19:00v', '16:00v 17:30v', '10:45r 18:15v', '13:30v 19:45v', '9:45r'],
  tb: ['9:00r 11:30r 15:15r', '10:15r 18:00r 19:30r', '12:30r 19:45v', '9:30v 17:00v', '11:00r 16:15r', '10:00r'],
  ir: ['10:30v 13:00r', '11:45r 16:00v', '9:00v 19:00r', '14:30r 15:45v', '10:00r 19:15v', '11:30v'],
  ms: ['11:00r 14:15v 19:15r', '9:30r 15:30r', '10:45v 14:00r', '12:15r 18:45v', '9:15v 16:45r', '11:15r']
}

export const SLOTS = Object.entries(BOOK)
  .flatMap(([who, days]) => days.flatMap((list, day) => list.split(' ').map((s) => {
    const [h, m] = s.slice(0, -1).split(':').map(Number)
    const t = h * 60 + m
    return { id: `${who}-${day}-${t}`, who, day, t, mode: s.endsWith('r') ? 'room' : 'video' }
  })))
  .sort((a, b) => a.day - b.day || a.t - b.t)

const part = (t) => (t < 720 ? 'am' : t < 1140 ? 'pm' : 'eve')

export function fitting({ topic, when, how }) {
  const who = TOPICS.find((x) => x.id === topic)?.who
  return SLOTS.filter((s) =>
    (!who || who.includes(s.who)) &&
    (!when || when === 'any' || part(s.t) === when) &&
    (!how || how === 'either' || s.mode === how))
}

/* The people to show for a set of answers, each with their fitting times.
   "Not sure" gets the three who are free soonest, three times each. */
export function matches(answers) {
  const fit = fitting(answers)
  const topic = TOPICS.find((x) => x.id === answers.topic)
  if (answers.topic === 'unsure') {
    const soonest = [...new Set(fit.map((s) => s.who))].slice(0, 3)
    return soonest.map((id) => ({ who: id, times: fit.filter((s) => s.who === id).slice(0, 3) }))
  }
  return topic.who.map((id) => ({ who: id, times: fit.filter((s) => s.who === id) })).filter((g) => g.times.length)
}

/* ---------- dates ---------- */
const fmt = (o) => new Intl.DateTimeFormat('en-GB', o)
const WD = fmt({ weekday: 'short' })
const WDL = fmt({ weekday: 'long' })
const DM = fmt({ day: 'numeric', month: 'short' })
const DML = fmt({ day: 'numeric', month: 'long' })

const describe = (d, now) => {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const isTomorrow = d.toDateString() === tomorrow.toDateString()
  return {
    name: isTomorrow ? 'Tomorrow' : WD.format(d),
    wd: WD.format(d),
    weekday: WDL.format(d),
    date: DM.format(d),
    long: `${WDL.format(d)} ${DML.format(d)}`
  }
}

/* The next six days the clinic is open (Sundays off), each with the day
   before it, which is when the reminder goes out. */
export function nextDays(now = new Date()) {
  const out = []
  for (let i = 1; out.length < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    if (d.getDay() === 0) continue
    const eve = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)
    const before = describe(eve, now)
    if (eve.toDateString() === now.toDateString()) before.name = 'Today'
    out.push({ ...describe(d, now), before })
  }
  return out
}

export const clock = (t) => {
  const h = Math.floor(t / 60)
  return { time: `${h % 12 || 12}:${String(t % 60).padStart(2, '0')}`, ap: h < 12 ? 'am' : 'pm' }
}
export const say = (t) => `${clock(t).time} ${clock(t).ap}`
export const modeName = (m) => (m === 'room' ? 'In person' : 'Video')
