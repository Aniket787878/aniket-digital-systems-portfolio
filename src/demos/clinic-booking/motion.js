import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

const EASE = 'cubic-bezier(.16,1,.3,1)'
export const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Times keep their identity between screens. Call keep() before changing
   state: every [data-k] then glides from where it was to where it lands
   (small chip, large button, the chosen time), and the ones that no longer
   fit shrink away where they stood. */
export function useTimesThatMove(root, ghosts, screen) {
  const before = useRef(null)

  useLayoutEffect(() => {
    const old = before.current
    before.current = null
    if (!old || !root.current) return
    const seen = new Set()
    let fresh = 0
    for (const el of root.current.querySelectorAll('[data-k]')) {
      const k = el.dataset.k
      seen.add(k)
      const a = old.get(k)
      const b = el.getBoundingClientRect()
      if (!b.width) continue
      if (!a) {
        el.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }],
          { duration: 420, delay: 120 + Math.min(fresh++ * 8, 260), easing: EASE, fill: 'backwards' })
        continue
      }
      const dx = a.rect.left + a.rect.width / 2 - (b.left + b.width / 2)
      const dy = a.rect.top + a.rect.height / 2 - (b.top + b.height / 2)
      const s = Math.min(a.rect.width / b.width, a.rect.height / b.height)
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(s - 1) < .02) continue
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: 'none' }],
        { duration: 700, delay: 90, easing: EASE, fill: 'backwards' })
    }
    let i = 0
    for (const [k, { el, rect }] of old) {
      if (seen.has(k) || !rect.width || rect.bottom < 0 || rect.top > window.innerHeight) continue
      const ghost = el.cloneNode(true)
      ghost.removeAttribute('data-k')
      ghost.removeAttribute('data-chip')
      ghost.tabIndex = -1
      Object.assign(ghost.style, { position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, margin: 0 })
      ghosts.current.appendChild(ghost)
      ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.35)' }],
        { duration: 340, delay: (i++ * 37) % 180, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' })
        .finished.then(() => ghost.remove(), () => ghost.remove())
    }
  }, [screen, root, ghosts])

  return useCallback(() => {
    if (still() || !root.current) return
    before.current = new Map([...root.current.querySelectorAll('[data-k]')]
      .map((el) => [el.dataset.k, { el, rect: el.getBoundingClientRect() }]))
  }, [root])
}

/* A number that counts down (or back up) to its new value. */
export function useCounting(n) {
  const [shown, setShown] = useState(n)
  const at = useRef(n)
  useEffect(() => {
    const from = at.current
    const long = still() ? 0 : 650
    let raf, start
    const step = (now) => {
      start ??= now
      const p = long ? Math.min((now - start) / long, 1) : 1
      at.current = Math.round(from + (n - from) * (1 - (1 - p) ** 3))
      setShown(at.current)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [n])
  return shown
}
