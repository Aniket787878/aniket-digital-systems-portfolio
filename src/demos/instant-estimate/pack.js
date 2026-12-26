/* Places boxes in the load space the way a removals crew does: from the cab
   backwards, near side first, resting on the floor or on something that can
   take weight. x runs along the van, y up, z across (0 is the cut-open side). */

const STEP = 10

const clash = (a, b) =>
  a.x < b.x + b.w && b.x < a.x + a.w &&
  a.y < b.y + b.h && b.y < a.y + a.h &&
  a.z < b.z + b.d && b.z < a.z + a.d

/* Only light things leave the floor. They must rest under at least 70% of
   their base, and along 70% of their near edge, so nothing looks afloat. */
function held(box, placed) {
  if (box.y === 0) return true
  if (!box.light) return false
  let area = 0
  let edge = 0
  for (const p of placed) {
    if (!p.base || p.y + p.h !== box.y) continue
    const x = Math.min(box.x + box.w, p.x + p.w) - Math.max(box.x, p.x)
    const z = Math.min(box.z + box.d, p.z + p.d) - Math.max(box.z, p.z)
    if (x <= 0 || z <= 0) continue
    area += x * z
    if (p.z <= box.z) edge += x
  }
  return area >= box.w * box.d * 0.7 && edge >= box.w * 0.7
}

/* Which free corner to try first. CAB_FIRST runs from the cab to the doors,
   with the near (open) side kept a little ahead so the load can be seen. */
export const CAB_FIRST = (a, b) => a[0] + 2 * a[2] - b[0] - 2 * b[2] || a[0] - b[0] || a[1] - b[1]
export const FLOOR_FIRST = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

/* When no free corner will take it, walk the whole load space in 10 cm steps,
   which finds the gaps a corner list misses. Narrowing by x, then z, keeps it
   quick enough to run on every tap. */
function search(van, thing, placed) {
  const floors = thing.light ? [...new Set([0, ...placed.filter((p) => p.base).map((p) => p.y + p.h)])] : [0]
  floors.sort((a, b) => a - b)
  for (let x = 0; x + thing.w <= van.L; x += STEP) {
    const along = placed.filter((p) => p.x < x + thing.w && x < p.x + p.w)
    for (let z = 0; z + thing.d <= van.W; z += STEP) {
      const lane = along.filter((p) => p.z < z + thing.d && z < p.z + p.d)
      for (const y of floors) {
        if (y + thing.h > van.H) break
        if (lane.some((p) => p.y < y + thing.h && y < p.y + p.h)) continue
        const box = { ...thing, x, y, z }
        if (held(box, lane)) return box
      }
    }
  }
  return null
}

/* The near row, the one seen through the cut side: one flat, tidy layer, no
   longer than `reach`. What does not suit it is returned to be packed behind. */
export function nearRow(van, list, reach) {
  const placed = []
  const rest = []
  const corners = [[0, 0]]
  for (const thing of list) {
    let spot = null
    for (const [x, y] of thing.far ? [] : corners) {
      if (x + thing.w > reach || y + thing.h > van.H) continue
      const box = { ...thing, x, y, z: 0, near: true, base: thing.base && !thing.perch }
      if (!held(box, placed) || placed.some((p) => clash(box, p))) continue
      spot = box
      break
    }
    if (!spot) { rest.push(thing); continue }
    placed.push(spot)
    corners.push([spot.x + spot.w, spot.y], [spot.x, spot.y + spot.h], [spot.x + spot.w, 0])
    corners.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  }
  return { placed, rest }
}

/* Everything in list goes on top of or behind what is `already` in.
   allOrNothing: stop at the first thing that will not go in. */
export function pack(van, list, corners = CAB_FIRST, allOrNothing = false, already = []) {
  const placed = [...already]
  const left = []
  let points = [[0, 0, 0]]
  const full = new Set() // kinds that no longer go in anywhere
  const open = ({ x, y, z, w, h, d }) => {
    const next = [
      [x + w, y, z], [x, y + h, z], [x, y, z + d],
      [x + w, 0, z], [x + w, y, 0], [x, y + h, 0], [0, y, z + d], [x, 0, z + d]
    ]
    const seen = new Set(points.map(String))
    points = points.concat(next.filter((p) => !seen.has(String(p)) && seen.add(String(p))))
    points.sort(corners)
  }
  already.forEach(open)
  for (const thing of list) {
    if (full.has(thing.type)) { left.push(thing); continue }
    let spot = null
    for (const [x, y, z] of points) {
      if (x + thing.w > van.L || y + thing.h > van.H || (y && !thing.light)) continue
      /* behind the near row, against the far wall first; else as asked */
      const wall = van.W - thing.d
      for (const depth of thing.far || already.length ? [wall, z] : z > wall ? [wall] : [z, wall]) {
        if (depth < 0 || depth > wall) continue
        /* a small box to test with: copying the whole thing for every corner is slow */
        const box = { x, y, z: depth, w: thing.w, h: thing.h, d: thing.d, light: thing.light }
        if (placed.some((p) => clash(box, p)) || !held(box, placed)) continue
        spot = { ...thing, x, y, z: depth }
        break
      }
      if (spot) break
    }
    if (!spot) spot = search(van, thing, placed)
    if (!spot) {
      full.add(thing.type)
      left.push(thing)
      if (allOrNothing) break
      continue
    }
    placed.push(spot)
    open(spot)
  }
  return { placed, left }
}
