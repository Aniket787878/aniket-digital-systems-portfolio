import { useEffect } from 'react'
import { clamp, lerp, paintSky, placeSun, reduced } from '../../sky/sky.js'

/* Drives the home page from the scroll position: the clock, the sky, the sun
   behind each piece, and which scene is showing. `MOMENTS` are the scenes'
   times in hours, in page order. Classes only (.on shows a scene, .go plays
   its one move), so React never re-renders on scroll. */
const MOMENTS = [8.5, 10 + 40 / 60, 14 + 20 / 60, 15 + 55 / 60, 18.5]
const N = MOMENTS.length
const LAST = N - 1
const CAL = 1

const clock = (n) => `${((Math.floor(n / 60) + 11) % 12) + 1}:${String(n % 60).padStart(2, '0')}`

export function useDay(ref) {
  useEffect(() => {
    const root = ref.current
    const $ = (s) => root.querySelector(s)
    const $$ = (s) => [...root.querySelectorAll(s)]
    const still = reduced()
    const scenes = $$('.scene'), words = $$('.lines>div')
    const born = performance.now()
    let marks = [], spots = [], A = 0, H = 1, queued = 0, gone = false

    /* Where a thing sits in its set, ignoring any move it is in the middle of. */
    const place = (e, set) => {
      let x = 0, y = 0, n = e
      while (n && n !== set) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent }
      return { x: x + e.offsetWidth / 2, y: y + e.offsetHeight / 2 }
    }

    function measure() {
      const top = (s) => $(s).getBoundingClientRect().top + scrollY
      const v = innerHeight
      A = top('.day')
      H = ($('.day').offsetHeight - v) / N
      marks = [[0, 7.2], [A, MOMENTS[0]]]
      MOMENTS.forEach((m, i) => {
        /* The calendar's line runs from 10:00 to its time while it shows. */
        if (i === CAL) marks.push([A + H * (i + 0.12), 10], [A + H * (i + 0.5), m])
        else marks.push([A + H * (i + 0.1), m])
        marks.push([A + H * (i + (i === LAST ? 0.96 : 0.86)), m])
      })
      const n = top('.night'), end = n + $('.night').offsetHeight, m = top('.morn')
      marks.push([n - v * 0.35, 25], [n, 26.5], [end - v * 1.05, 26.5], [m - v * 0.4, 30.6], [m + v * 0.05, 32], [document.documentElement.scrollHeight - v, 37])
      marks.sort((x, y) => x[0] - y[0])
      for (const f of $$('.fly')) {
        const set = f.closest('.set'), a = place(f, set), b = place($(`#${f.dataset.to}`), set)
        f.style.setProperty('--dx', `${b.x - a.x}px`)
        f.style.setProperty('--dy', `${b.y - a.y}px`)
      }
      /* The sun waits behind the top right corner of each scene's piece. */
      const stage = $('.stage').getBoundingClientRect()
      spots = scenes.map((s) => {
        s.style.transition = 'none'
        s.style.transform = 'none'
        const e = s.querySelector('[data-sunpiece]'), r = e.getBoundingClientRect()
        s.style.transform = ''
        void s.offsetWidth
        s.style.transition = ''
        return { x: r.right, y: r.top - stage.top + ('low' in e.dataset ? r.height * 0.62 : 0) }
      })
    }

    const hourAt = (y) => {
      for (let i = 1; i < marks.length; i++) {
        if (y > marks[i][0]) continue
        const [p, q] = [marks[i - 1], marks[i]]
        return p[1] + (q[1] - p[1]) * ((y - p[0]) / Math.max(1, q[0] - p[0]))
      }
      return 37
    }

    function frame() {
      queued = 0
      if (gone) return
      const y = Math.max(0, scrollY), v = innerHeight, h = hourAt(y), phone = innerWidth < 821
      paintSky(h)

      const R = Math.max(innerWidth, v) * 0.041
      const at = (s) => {
        const r = $(s).getBoundingClientRect()
        return { x: r.right - (phone ? R * 0.7 : 0), y: r.top - R * 0.15 }
      }
      const u = (y - A) / H, k = clamp(Math.floor(u), 0, LAST), night = h > 21 && h < 29
      let sun, opacity = 1
      if (u < 0) {
        const a = at(phone ? '.next' : '.wait'), f = clamp((y - (A - v * 0.75)) / (v * 0.75)) ** 2
        sun = { x: lerp(a.x, spots[0].x, f), y: lerp(a.y, spots[0].y, f) }
        if (!still) {
          const e = 1 - Math.pow(1 - clamp((performance.now() - born) / 1400), 4)
          sun.y += (1 - e) * v * 0.35
          if (e < 1) ask()
        }
      } else if (u < N) {
        const f = k < LAST ? clamp((u - k - 0.88) / 0.12) : 0, a = spots[k], b = spots[Math.min(LAST, k + 1)]
        sun = { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) }
      } else if (h <= 21) sun = { x: spots[LAST].x, y: spots[LAST].y - (y - A - H * N) }
      else if (night) {
        sun = at('.win')
        opacity = clamp((h - 21) / 2) * clamp((29 - h) * 2)
      } else {
        sun = at('.sheet')
        sun.y = lerp(v * 1.2, sun.y, clamp((h - 29) / 2.4))
      }
      if (u >= 0 && u < N) sun.x -= phone ? R * 0.7 : 0
      if (!night && u < N) sun.y = Math.max(sun.y, (phone ? 64 : 84) + R)
      placeSun(sun.x, sun.y, night ? 0.6 : phone ? 0.8 : 1, opacity)

      const f = u - k
      scenes.forEach((e, n) => {
        const on = n === k && (n === 0 || f > 0.04) && f < (n === LAST ? 0.97 : 0.93)
        e.classList.toggle('on', on)
        words[n].classList.toggle('on', on)
        e.classList.toggle('go', still || (n === k && f > 0.34) || n < k)
      })
      /* The calendar's line and the big clock show the same time. */
      const c = still ? MOMENTS[CAL] : clamp(h, 10, MOMENTS[CAL])
      $('.now').style.setProperty('--now', `calc(var(--h)*${c - 10})`)
      $('.now b').textContent = clock(Math.round(c * 60))
      const n = Math.round(clamp(h, MOMENTS[0], MOMENTS[LAST]) * 60)
      $('[data-time]').textContent = clock(n)
      $('[data-ampm]').textContent = n < 720 ? 'AM' : 'PM'
      if (still || $('.win').getBoundingClientRect().top < v * 0.45) $('.win').classList.add('lit')
    }
    const ask = () => { if (!queued && !gone) queued = requestAnimationFrame(frame) }
    const all = () => { if (!gone) { measure(); frame() } }

    all()
    document.fonts.ready.then(all)
    /* Pictures and late fonts change the page's height, so measure again. */
    const watch = new ResizeObserver(all)
    watch.observe(root)
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', all)
    return () => {
      gone = true
      cancelAnimationFrame(queued)
      watch.disconnect()
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', all)
    }
  }, [ref])
}
