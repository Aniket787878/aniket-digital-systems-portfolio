import { useEffect } from 'react'
import { clamp, lerp, paintSky, placeSun, reduced } from './sky.js'

/* A page's stretch of the day: the clock runs from `from` to `to` as the
   page scrolls, and the sun moves from sun[0] to sun[1], each [x, y] as a
   share of the window. With reduced motion the sky stays at `from`. */
export function useSky(from, to = from, sun = [[0.86, 0.24], [0.7, 0.5]]) {
  const key = JSON.stringify(sun)
  useEffect(() => {
    const [a, b] = JSON.parse(key)
    const still = reduced()
    let queued = 0
    const frame = () => {
      queued = 0
      const room = document.documentElement.scrollHeight - innerHeight
      const t = still ? 0 : clamp(room > 0 ? scrollY / room : 0)
      const h = lerp(from, to, t)
      const night = h > 21 && h < 29
      const phone = innerWidth < 821
      paintSky(h)
      placeSun(lerp(a[0], b[0], t) * innerWidth, lerp(a[1], b[1], t) * innerHeight, night ? 0.6 : phone ? 0.8 : 1)
    }
    const ask = () => { if (!queued) queued = requestAnimationFrame(frame) }
    frame()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(queued)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [from, to, key])
}
