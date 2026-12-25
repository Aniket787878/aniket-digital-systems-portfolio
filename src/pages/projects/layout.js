/* How the /projects tiles share the width. Every picture keeps its own
   shape (nothing is cropped), and rows are sized so the tiles in them end
   level. Order is the order in work.js. */
export const aspectOf = (media) => (media.w && media.h ? media.w / media.h : 1.6)

const isTall = (item) => Boolean(item) && aspectOf(item.media) < 1

/* Rows are either 'feature' (one big tile beside two stacked small ones,
   the big one swapping sides each time) or 'line' (one to three tiles of
   equal height). */
export function planRows(items) {
  const rows = []
  let featureTurn = true
  let mirrored = false
  let i = 0

  while (i < items.length) {
    const rest = items.slice(i, i + 3)
    const left = items.length - i
    let row

    if (rest.length === 3 && rest.every(isTall)) {
      row = { kind: 'line', items: rest }
    } else if (isTall(rest[0]) || isTall(rest[1])) {
      row = { kind: 'line', items: rest.slice(0, 2) }
    } else if (left >= 3 && left !== 4 && !isTall(rest[2]) && (featureTurn || left === 3)) {
      row = { kind: 'feature', mirrored, items: rest }
      mirrored = !mirrored
      featureTurn = false
    } else {
      row = { kind: 'line', items: rest.slice(0, 2) }
      featureTurn = true
    }

    rows.push(row)
    i += row.items.length
  }
  return rows
}
