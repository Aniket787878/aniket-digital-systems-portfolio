/* Sample rules of a made-up moving firm. Pure functions, no React, so the
   test (tests/demo-estimate.cjs) can run them as they are.

   Units: items and vans in centimetres, out in cubic metres and hours.

   VOLUME  each item takes its own box: length x height x depth.
   VAN     the smallest van the load can be strapped safely into:
           small up to 8 m3, medium up to 14, large up to 24. If the things
           do not physically go in, the next size up. Over 24 m3 the large
           van makes one more trip for every further 24.
   CREW    by volume (2 up to 12 m3, 3 up to 24, 4 above), at least 3 for a
           piano or safe, and at least 3 for stairs with more than 8 m3.
   HOURS   four parts, added up:
             loading  1 hour to arrive and wrap, plus carrying. 2 people carry
                      4 m3 an hour, 3 carry 6, 4 carry 8. A bigger crew never
                      starts below the smaller crew's longest day.
             access   each end: ground floor 0, lift 30 min, stairs 30 to 90
                      min by volume.
             heavy    the heavy items' minutes, rounded up to half an hour.
             travel   same area 30 min, across the city 1 h, another city 3 h,
                      once per trip.
           The range shown is the whole hour under the total, and one more.
   More things or harder access can never give fewer hours or people. */

import { CAB_FIRST, FLOOR_FIRST, nearRow, pack } from './pack.js'

/* w along the van, h up, d across. tier: loading order (1 goes against the
   cab). light: may be lifted onto other things. base: others may sit on it.
   far: stands against the far wall. perch: nothing on it in the near row. */
const item = (name, many, w, h, d, tier, more = {}) => ({ name, many, w, h, d, tier, ...more })

export const ITEMS = {
  fridge: item('Fridge', 'fridges', 70, 180, 70, 1, { heavy: 15 }),
  washer: item('Washing machine', 'washing machines', 60, 85, 60, 1, { heavy: 15 }),
  piano: item('Upright piano', 'pianos', 150, 125, 65, 1, { heavy: 60, three: true }),
  safe: item('Safe', 'safes', 60, 80, 60, 1, { heavy: 45, three: true, base: true }),
  printer: item('Office printer', 'office printers', 65, 110, 60, 1, { heavy: 15, base: true }),
  server: item('Server cabinet', 'server cabinets', 60, 180, 80, 1, { heavy: 30, base: true, far: true }),
  wardrobe: item('Wardrobe', 'wardrobes', 110, 200, 60, 2, { base: true, far: true }),
  cabinet: item('Filing cabinet', 'filing cabinets', 50, 132, 62, 2, { base: true }),
  bed: item('Double bed', 'double beds', 200, 66, 90, 3, { light: true, base: true }),
  single: item('Single bed', 'single beds', 195, 62, 90, 3, { light: true, base: true }),
  sofa: item('Sofa', 'sofas', 200, 86, 85, 3, { base: true }),
  meeting: item('Meeting table', 'meeting tables', 240, 75, 110, 3, { base: true }),
  table: item('Dining table', 'dining tables', 160, 76, 90, 3, { light: true, base: true }),
  desk: item('Desk', 'desks', 140, 75, 70, 3, { light: true, base: true }),
  drawers: item('Chest of drawers', 'chests of drawers', 90, 90, 50, 4, { light: true, base: true }),
  bookshelf: item('Bookshelf', 'bookshelves', 80, 180, 35, 4, { base: true, far: true }),
  shelving: item('Shelf unit', 'shelf units', 90, 180, 40, 4, { base: true, far: true }),
  whiteboard: item('Whiteboard', 'whiteboards', 160, 110, 12, 4, { far: true }),
  armchair: item('Armchair', 'armchairs', 90, 90, 85, 4, { light: true, base: true }),
  tvunit: item('TV and stand', 'TVs and stands', 130, 108, 45, 4, { light: true }),
  coffee: item('Coffee table', 'coffee tables', 100, 46, 55, 5, { light: true, base: true }),
  officechair: item('Office chair', 'office chairs', 62, 100, 62, 5, { light: true, perch: true }),
  mchair: item('Meeting chair', 'meeting chairs', 55, 84, 55, 5, { light: true, base: true, perch: true }),
  chair: item('Dining chair', 'dining chairs', 46, 92, 50, 5, { light: true, base: true, perch: true }),
  box: item('Boxes', 'boxes', 52, 40, 44, 6, { light: true, base: true, step: 5, max: 80 })
}

export const VANS = [
  { id: 'small', name: 'Small van', L: 300, H: 180, W: 175, holds: 9, upTo: 8 },
  { id: 'medium', name: 'Medium van', L: 450, H: 220, W: 200, holds: 19, upTo: 14 },
  { id: 'large', name: 'Large van', L: 610, H: 240, W: 220, holds: 32, upTo: 24 }
]

export const KINDS = {
  home: {
    title: 'A home',
    hint: 'Starts as a one bedroom flat',
    rooms: [
      ['Living room', ['sofa', 'armchair', 'tvunit', 'bookshelf', 'coffee', 'piano']],
      ['Bedroom', ['bed', 'single', 'wardrobe', 'drawers']],
      ['Kitchen', ['fridge', 'washer', 'table', 'chair']],
      ['Packed up', ['box']]
    ],
    start: { sofa: 1, armchair: 1, tvunit: 1, bookshelf: 1, coffee: 1, bed: 1, wardrobe: 1, drawers: 1, fridge: 1, washer: 1, table: 1, chair: 4, box: 20 }
  },
  office: {
    title: 'An office',
    hint: 'Starts as a small team',
    rooms: [
      ['Desks', ['desk', 'officechair', 'printer']],
      ['Storage', ['cabinet', 'shelving', 'safe', 'server', 'box']],
      ['Meeting room', ['meeting', 'mchair', 'whiteboard']]
    ],
    start: { desk: 4, officechair: 4, printer: 1, cabinet: 2, shelving: 2, meeting: 1, mchair: 6, box: 20 }
  },
  big: {
    title: 'A few big things',
    hint: 'Starts with four heavy ones',
    rooms: [
      ['Furniture', ['sofa', 'armchair', 'bed', 'single', 'wardrobe', 'drawers', 'table', 'piano']],
      ['Appliances', ['fridge', 'washer']],
      ['Packed up', ['box']]
    ],
    start: { sofa: 1, bed: 1, fridge: 1, washer: 1 }
  }
}

export const ACCESS = [['ground', 'Ground floor'], ['lift', 'Lift'], ['stairs', 'Stairs']]
export const DISTANCES = [['area', 'Same area'], ['city', 'Across the city'], ['far', 'Another city']]
const TRAVEL = { area: 0.5, city: 1, far: 3 }

export const maxOf = (id) => ITEMS[id].max ?? 12
export const stepOf = (id) => ITEMS[id].step ?? 1
const cubic = (t) => (t.w * t.h * t.d) / 1e6

export function volumeOf(counts) {
  return Object.entries(counts).reduce((sum, [id, n]) => sum + cubic(ITEMS[id]) * n, 0)
}

/* Whole cubic metres, rounded up, as shown on screen. */
export const metres = (v) => Math.ceil(v - 1e-6)

/* The loading order: heavy to the cab, then furniture, boxes last. Within a
   tier one of each kind comes before the second of any, biggest first. */
function loadList(counts) {
  const list = []
  for (const [id, n] of Object.entries(counts)) {
    for (let i = 0; i < n; i++) list.push({ ...ITEMS[id], type: id, n: i, key: `${id}-${i}` })
  }
  return list.sort((a, b) => a.tier - b.tier || a.n - b.n || cubic(b) - cubic(a) || a.type.localeCompare(b.type))
}

/* The usual order first. If something is left on the pavement, try other ways
   of loading the same things before asking for a bigger van. */
const OTHER_WAYS = [
  (a, b) => !!a.light - !!b.light || b.w * b.d - a.w * a.d,
  (a, b) => (a.tier === 6) - (b.tier === 6) || b.w * b.d - a.w * a.d
]

/* The order for the near row: the heavy things at the cab, then one of each
   piece of furniture, the boxes, and only then the second of anything. */
const SHOW = ['fridge', 'washer', 'piano', 'safe', 'printer', 'cabinet', 'sofa', 'meeting', 'desk', 'bed', 'single', 'drawers', 'armchair', 'tvunit', 'table', 'coffee', 'officechair', 'mchair', 'chair', 'box']
const turn = (t) => (t.type === 'box' ? 1 : t.n ? 2 : 0)
const showOrder = (a, b) => turn(a) - turn(b) || SHOW.indexOf(a.type) - SHOW.indexOf(b.type) || a.n - b.n

/* The near row is as long as the van is booked, so the fill reads true. */
function tidy(van, list, allOrNothing) {
  const booked = list.reduce((m, t) => m + cubic(t), 0) / van.upTo
  const { placed, rest } = nearRow(van, [...list].sort(showOrder), van.L * Math.min(1, Math.max(0.7, booked + 0.12)))
  return pack(van, rest, CAB_FIRST, allOrNothing, placed)
}

/* Where everything sits if it all goes in this van, else null. */
function fit(van, list) {
  const first = tidy(van, list, true)
  if (!first.left.length && first.placed.length === list.length) return first.placed
  for (const order of [null, ...OTHER_WAYS]) {
    const ordered = order ? [...list].sort(order) : list
    for (const corners of [CAB_FIRST, FLOOR_FIRST]) {
      const { placed, left } = pack(van, ordered, corners, true)
      if (!left.length) return placed
    }
  }
  return null
}

/* Which van, and where every item sits in it: { van, trips: [placed] } */
export function planLoad(counts) {
  const list = loadList(counts)
  const volume = volumeOf(counts)
  const last = VANS.length - 1
  if (volume <= VANS[last].upTo) {
    for (let van = VANS.findIndex((v) => volume <= v.upTo); van <= last; van++) {
      const placed = fit(VANS[van], list)
      if (placed) return { van, trips: [placed] }
    }
  }
  const trips = []
  let rest = list
  while (rest.length) {
    let used = 0
    let cut = 0
    while (cut < rest.length && used + cubic(rest[cut]) <= VANS[last].upTo) used += cubic(rest[cut++])
    const { placed, left } = tidy(VANS[last], rest.slice(0, cut))
    trips.push(placed)
    rest = [...left, ...rest.slice(cut)]
  }
  return { van: last, trips }
}

const half = (h) => Math.round(h * 2) / 2

function loading(v) {
  if (v <= 0) return 0
  const carry = v <= 12 ? v / 4 : v <= 24 ? Math.max(3, v / 6) : Math.max(4, v / 8)
  return half(1 + carry)
}

const climb = (how, v) => (how === 'ground' || v <= 0 ? 0 : how === 'lift' ? 0.5 : v <= 6 ? 0.5 : v <= 20 ? 1 : 1.5)

export function hoursText(h) {
  if (h === 0) return 'nothing'
  if (h < 1) return `${h * 60} minutes`
  const whole = Math.floor(h)
  return h === whole ? `${whole} ${whole === 1 ? 'hour' : 'hours'}` : `${whole}½ hours`
}

const listNames = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`)

function accessText(from, to) {
  if (from === to) return { ground: 'Ground floor at both ends', lift: 'A lift at both ends', stairs: 'Stairs at both ends' }[from]
  const set = [from, to]
  if (set.includes('stairs') && set.includes('lift')) return 'Stairs at one end, a lift at the other'
  return set.includes('stairs') ? 'Stairs at one end' : 'A lift at one end'
}

/* Everything the screens say about the job. `plan` saves packing twice. */
export function estimate(counts, { from, to, distance }, plan = planLoad(counts)) {
  const volume = volumeOf(counts)
  const trips = plan.trips.length
  const has = (id) => (counts[id] || 0) > 0
  const heavy = Object.keys(ITEMS).filter((id) => ITEMS[id].heavy && has(id))

  const paceCrew = volume <= 12 ? 2 : volume <= 24 ? 3 : 4
  const needsThree = heavy.filter((id) => ITEMS[id].three)
  const stairsCrew = (from === 'stairs' || to === 'stairs') && volume > 8 ? 3 : 2
  const crew = Math.max(paceCrew, needsThree.length ? 3 : 2, stairsCrew)
  const crewWhy = crew === paceCrew
    ? (crew === 2 ? 'A light load' : crew === 3 ? 'A third pair of hands for this size' : 'A big load')
    : needsThree.length ? `The ${ITEMS[needsThree[0]].name.toLowerCase()} needs three` : 'Stairs need a third person'

  const load = loading(volume)
  const access = climb(from, volume) + climb(to, volume)
  const heavyMinutes = heavy.reduce((m, id) => m + ITEMS[id].heavy * counts[id], 0)
  const lifting = Math.ceil(heavyMinutes / 30) / 2
  const travel = TRAVEL[distance] * trips
  const total = load + access + lifting + travel

  const heavyNames = heavy.map((id) => (counts[id] > 1 ? ITEMS[id].many : ITEMS[id].name.toLowerCase()))
  const heavyText = heavyNames.length
    ? `Heavy: ${heavyNames.length > 3 ? `${heavyNames.length} kinds of item` : listNames(heavyNames)}`
    : 'Nothing very heavy'

  const far = DISTANCES.find(([id]) => id === distance)[1]
  const reasons = [
    { id: 'load', text: `Load and unload ${metres(volume)} cubic metres`, hours: load },
    { id: 'access', text: accessText(from, to), hours: access },
    { id: 'heavy', text: heavyText, hours: lifting },
    { id: 'travel', text: trips > 1 ? `${far}, ${trips} trips` : far, hours: travel }
  ]

  return { volume, van: VANS[plan.van], vanIndex: plan.van, trips, crew, crewWhy, total, low: Math.floor(total), high: Math.floor(total) + 1, reasons }
}

/* The next fourteen days from `today`. A job of five hours or more needs a
   whole day, so a free morning or afternoon is no use to it. */
const DIARY = ['full', 'am', 'free', 'free', 'pm', 'full', 'free', 'am', 'free', 'full', 'free', 'pm', 'am', 'free']

export function diary(today, longJob) {
  return DIARY.map((state, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1)
    const open = date.getDay() === 0 ? 'full' : state
    const short = longJob && (open === 'am' || open === 'pm')
    return { id: `d${i}`, date, open, short, can: open !== 'full' && !short }
  })
}
