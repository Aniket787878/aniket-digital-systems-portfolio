/* The sky behind every page. One clock value (hours, may run past 24) gives
   the two sky colours, the sun colour, the stars and light or dark ink. */

/* hour, top colour, horizon colour, sun colour */
const KEYS = [
  [7, '#bcd3ee', '#ffd9bd', '#fff1d2'],
  [9, '#c4dbf1', '#fde9d8', '#fff6e4'],
  [10.67, '#b9d6f2', '#eef4f8', '#ffffff'],
  [14, '#a9cdf0', '#f6ecd8', '#fffbe9'],
  [16, '#8fb6de', '#ffd9a6', '#fff0bf'],
  [18.2, '#5b5f9c', '#ff9a57', '#ffd27a'],
  [19.6, '#2a2350', '#b3486b', '#ff8a4a'],
  [21, '#0b0d22', '#2a1c3f', '#c9d3ff'],
  [26.5, '#04060f', '#0c1226', '#dfe6ff'],
  [29.4, '#1d2450', '#7a4a78', '#ffb27a'],
  [30.6, '#7b8fc9', '#ffb98c', '#ffd9a0'],
  [32, '#bcd6f0', '#ffe3c9', '#fff3dc'],
  [37, '#c9ddf0', '#ffd2a3', '#ffe9c0']
]
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => {
  const x = rgb(a), y = rgb(b)
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`
}
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function paintSky(h) {
  let i = 1
  while (i < KEYS.length - 1 && h > KEYS[i][0]) i++
  const p = KEYS[i - 1], q = KEYS[i], t = clamp((h - p[0]) / (q[0] - p[0]))
  const s = document.body.style
  s.setProperty('--top', mix(p[1], q[1], t))
  s.setProperty('--bot', mix(p[2], q[2], t))
  s.setProperty('--sun', mix(p[3], q[3], t))
  document.body.classList.toggle('dark', h > 17.9 && h < 30.4)
  const stars = document.querySelector('.stars')
  if (stars) stars.style.opacity = h > 20 && h < 30 ? Math.min(1, (h - 20) / 2, 30 - h) : 0
}

/* x and y in pixels from the window's top left */
export function placeSun(x, y, scale = 1, opacity = 1) {
  const sun = document.querySelector('.sun')
  if (!sun) return
  sun.style.opacity = opacity
  sun.style.transform = `translate(${x}px,${y}px) scale(${scale})`
}

export function drawStars() {
  const cv = document.querySelector('.stars')
  if (!cv) return
  const cx = cv.getContext('2d'), w = (cv.width = innerWidth), h = (cv.height = innerHeight)
  let s = 7
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 150; i++) {
    cx.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.65})`
    cx.beginPath()
    cx.arc(r() * w, r() * h * 0.8, r() * 1.2 + 0.3, 0, 7)
    cx.fill()
  }
}

/* Leaves the page with no trace of the sky (the demos bring their own look). */
export function clearSky() {
  document.body.classList.remove('dark')
  for (const v of ['--top', '--bot', '--sun']) document.body.style.removeProperty(v)
}
