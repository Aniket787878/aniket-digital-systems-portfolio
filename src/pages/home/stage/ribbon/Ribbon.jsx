import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import './ribbon.css'

/*
  The saffron stream of light: a bundle of glowing threads drawn inside
  one section (the first screen and the close), behind its content.

  It never runs through text. Everything in the section marked data-clear
  is measured and the threads are dimmed to nothing across it: "text" uses
  the tight bounds of the lines, "box" the element's own box (buttons,
  tabs). The shape is also laid out around the content:

  - hero: in from the lower left under the copy, behind the stage
    (data-anchor="stage"), out at the top right. Phones: down the free
    side from the top right and away behind the stage.
  - close: down the empty left side and into the buttons
    (data-anchor="actions").

  three.js loads as its own chunk after first paint (the scene module is
  imported dynamically), never in the main bundle. No WebGL: nothing is
  drawn and the page is unchanged. Reduced motion: one still frame. The
  loop stops while the section is off screen or the tab is hidden.
*/

let webglOk
function hasWebGL() {
  if (webglOk === undefined) {
    try {
      const c = document.createElement('canvas')
      webglOk = !!(c.getContext('webgl2') || c.getContext('webgl'))
    } catch {
      webglOk = false
    }
  }
  return webglOk
}

/* The cubic spine and widths, in pixels of the section box. `b` is the
   section's rect, `a` the anchor element's rect in the same space. */
function shapeFor(variant, W, H, a, wide, copyBottom) {
  const base = { twist: 4.4, pinchW: 0.16, calm: 0 }
  if (variant === 'close') {
    const y = a ? a.top + a.height / 2 : H * 0.7
    const x = a ? a.left : W * 0.35
    return {
      ...base,
      p: [[-0.04 * W, -0.12 * H], [0.02 * W, 0.62 * H], [x - 0.2 * W, y + 46], [x + 24, y]],
      wMax: 0.34 * H,
      wMin: 18,
      pinchT: 0.84,
      gain: 0.45
    }
  }
  if (wide && a) {
    return {
      ...base,
      p: [
        [-0.06 * W, H * 0.9],
        [0.22 * W, Math.max(H * 0.98, copyBottom + 160)],
        [a.left - 0.02 * W, a.top + a.height * 0.82],
        [1.04 * W, -0.08 * H]
      ],
      wMax: 0.26 * H,
      wMin: 34,
      pinchT: 0.56,
      gain: 0.5
    }
  }
  const top = a ? a.top : H * 0.6
  return {
    ...base,
    p: [[1.12 * W, 40], [0.98 * W, top * 0.62], [0.82 * W, top + 40], [-0.2 * W, top + 220]],
    wMax: 0.36 * W,
    wMin: 8,
    pinchT: 0.62,
    gain: 0.5
  }
}

export default function Ribbon({ section, variant }) {
  const reduce = useReducedMotion()
  const wrap = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const host = section.current
    if (!host || !hasWebGL()) return undefined
    let ribbon = null
    let shape = null
    let rects = []
    let raf = 0
    let alive = true
    let visible = false
    const range = document.createRange()
    let textRect = null
    const t0 = performance.now()

    const draw = (now) => {
      raf = 0
      if (!ribbon || !alive || !shape) return
      ribbon.frame(reduce ? 4 : (now - t0) / 1000, shape, rects)
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(draw)
    }
    const kick = () => {
      if (!raf && alive) raf = requestAnimationFrame(draw)
    }

    const measure = () => {
      if (!ribbon) return
      const box = host.getBoundingClientRect()
      if (!box.width || !box.height) return
      const local = (r) => ({ left: r.left - box.left, top: r.top - box.top, width: r.width, height: r.height })
      let copyBottom = 0
      rects = [...host.querySelectorAll('[data-clear]')].slice(0, 10).map((el) => {
        let r
        if (el.dataset.clear === 'text') {
          const t = textRect(el, range)
          if (!t) return [0, 0, 0, 0, 0]
          // textRect answers in page coordinates.
          const top = box.top + window.scrollY
          r = [t[0] - box.left, t[1] - top, t[2] - box.left, t[3] - top]
        } else {
          const b = local(el.getBoundingClientRect())
          r = [b.left, b.top, b.left + b.width, b.top + b.height]
        }
        if (!el.closest('.wf-stage')) copyBottom = Math.max(copyBottom, r[3])
        return [...r, 1]
      })
      const anchor = host.querySelector('[data-anchor]')
      shape = shapeFor(
        variant,
        box.width,
        box.height,
        anchor && local(anchor.getBoundingClientRect()),
        window.innerWidth >= 1024,
        copyBottom
      )
      ribbon.resize(box.width, box.height)
      kick()
    }

    const resized = new ResizeObserver(measure)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) kick()
    })
    const onVisible = () => !document.hidden && kick()

    import('./RibbonScene.js')
      .then((mod) => {
        if (!alive || !canvasRef.current) return
        textRect = mod.textRect
        const wide = window.innerWidth >= 1024
        try {
          ribbon = mod.createRibbon(canvasRef.current, {
            threads: wide ? 260 : 110,
            steps: wide ? 140 : 64,
            sparks: wide ? 90 : 24,
            dpr: Math.min(window.devicePixelRatio || 1, 2)
          })
        } catch {
          return
        }
        wrap.current?.classList.add('is-on')
        measure()
        resized.observe(host)
        // Text that changes under the stream (the stage caption) too.
        host.querySelectorAll('[data-clear]').forEach((el) => resized.observe(el))
        seen.observe(host)
        document.fonts?.ready.then(() => alive && measure())
      })
      .catch(() => {})
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      alive = false
      if (raf) cancelAnimationFrame(raf)
      resized.disconnect()
      seen.disconnect()
      document.removeEventListener('visibilitychange', onVisible)
      ribbon?.dispose()
    }
  }, [reduce, section, variant])

  return (
    <div className="wf-stream" ref={wrap} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
