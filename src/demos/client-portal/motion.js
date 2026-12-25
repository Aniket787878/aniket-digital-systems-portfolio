export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* The reading move: a short wait, the line crosses the sheet, each value
   flies to the list. READ_MS is when the sheet counts as read. */
export const WAIT = 250
export const SCAN = 1600
export const FLY = 560
export const READ_MS = WAIT + SCAN + FLY + 120
