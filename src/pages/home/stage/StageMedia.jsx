import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '../../../analytics.js'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* A portrait piece (a reel) is shown whole; everything else fills the frame. */
const fit = (media) => ({
  objectFit: media.h > media.w ? 'contain' : 'cover',
  objectPosition: media.h > media.w ? '50% 50%' : media.focus
})

/* What fills the stage for one item of src/work.js: a picture that opens
   its page, a film, or a before-and-after. The last two have their own
   controls, so their way to the page is a link beside them. */
export default function StageMedia({ piece, eager }) {
  const { media, to } = piece

  if (media.kind === 'video') return <Film piece={piece} />
  if (media.kind === 'compare') return <Compare piece={piece} />

  return (
    <Link to={to} className="wf-shot">
      <img
        src={media.src}
        alt={media.alt}
        width={media.w}
        height={media.h}
        style={fit(media)}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </Link>
  )
}

function OpenLink({ piece }) {
  return (
    <Link to={piece.to} className="wf-open">
      Open<span className="sr-only"> {piece.title}</span>
      <span aria-hidden="true"> &rarr;</span>
    </Link>
  )
}

/* Poster first; plays muted and looping while on screen (never by itself
   under reduced motion). A tap turns the sound on, the next turns it off. */
function Film({ piece }) {
  const { media } = piece
  const ref = useRef(null)
  const [sound, setSound] = useState(false)

  useEffect(() => {
    const video = ref.current
    video.muted = true
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!reducedMotion()) video.play()?.catch(() => {})
          return
        }
        video.pause()
        video.muted = true
        setSound(false)
      },
      { threshold: 0.4 }
    )
    seen.observe(video)
    return () => seen.disconnect()
  }, [])

  const toggle = () => {
    const video = ref.current
    const on = !sound
    video.muted = !on
    if (on) {
      video.play()?.catch(() => {})
      track('film_sound')
    } else if (reducedMotion()) {
      video.pause()
    }
    setSound(on)
  }

  return (
    <div className="wf-film">
      <video
        ref={ref}
        src={media.src}
        poster={media.poster}
        style={fit(media)}
        loop
        playsInline
        preload="none"
        aria-label={media.alt}
      />
      <button type="button" className="wf-film-sound" aria-pressed={sound} onClick={toggle}>
        <span className="sr-only">Sound for {piece.title}</span>
        <span aria-hidden="true">{sound ? 'Sound on' : 'Tap for sound'}</span>
      </button>
      <OpenLink piece={piece} />
    </div>
  )
}

/* Before on the left of the line, after on the right. Drag anywhere, or
   focus the handle and use the arrow keys. Vertical swipes still scroll. */
function Compare({ piece }) {
  const { media } = piece
  const box = useRef(null)
  const [cut, setCut] = useState(50)
  const clamp = (v) => Math.round(Math.min(100, Math.max(0, v)))

  const follow = (e) => {
    const r = box.current.getBoundingClientRect()
    setCut(clamp(((e.clientX - r.left) / r.width) * 100))
  }
  const onPointerDown = (e) => {
    if (e.target.closest('a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    follow(e)
  }
  const onPointerMove = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) follow(e)
  }
  const onKeyDown = (e) => {
    const next = {
      ArrowLeft: cut - 5,
      ArrowDown: cut - 5,
      ArrowRight: cut + 5,
      ArrowUp: cut + 5,
      Home: 0,
      End: 100
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setCut(clamp(next))
  }

  return (
    <div
      className="wf-compare"
      ref={box}
      style={{ '--cut': `${cut}%` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
    >
      <img src={media.src} alt={media.alt} style={fit(media)} draggable="false" />
      <img src={media.before} alt="" className="wf-compare-before" style={fit(media)} draggable="false" />
      <span className="wf-compare-line" aria-hidden="true" />
      <button
        type="button"
        className="wf-compare-handle"
        role="slider"
        aria-label={`Before and after, ${piece.title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={cut}
        aria-valuetext={`${cut}% before`}
        onKeyDown={onKeyDown}
      >
        <span aria-hidden="true">&lsaquo; &rsaquo;</span>
      </button>
      <OpenLink piece={piece} />
    </div>
  )
}
