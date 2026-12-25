import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/icons.jsx'
import { aspectOf } from './layout.js'

/* One piece of work: picture, title, status. Nothing else.
   An image tile is one link. A video or a before/after has controls of its
   own, so there only the title links (no control inside a link). */
export default function WorkTile({ item, eager = false }) {
  const { media, title, status, to } = item
  const style = { '--a': aspectOf(media) }
  const caption = (heading) => (
    <div className="wk-cap">
      <h2 className="wk-title">{heading}</h2>
      <p className="wk-status">{status}</p>
    </div>
  )

  if (media.kind === 'video' || media.kind === 'compare') {
    const Player = media.kind === 'video' ? VideoMedia : CompareMedia
    return (
      <article className="wk-tile" style={style} data-kind={media.kind}>
        <Player media={media} title={title} eager={eager} />
        {caption(
          to ? (
            <Link to={to} className="wk-title-link">
              {title}
            </Link>
          ) : (
            title
          )
        )}
      </article>
    )
  }

  const body = (
    <>
      <div className="wk-media">
        <Picture media={media} src={media.src} alt={media.alt} eager={eager} />
      </div>
      {caption(title)}
    </>
  )

  return (
    <article className="wk-tile" style={style} data-kind="image">
      {to ? (
        <Link to={to} className="wk-link">
          {body}
        </Link>
      ) : (
        body
      )}
    </article>
  )
}

function Picture({ media, src, alt, eager, className = '' }) {
  return (
    <img
      className={`wk-img${className ? ` ${className}` : ''}`}
      src={src}
      alt={alt}
      width={media.w}
      height={media.h}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
      style={media.focus ? { objectPosition: media.focus } : undefined}
    />
  )
}

/* Poster first. Nothing downloads or plays until it is tapped, so sound
   only ever starts because the visitor asked for it. */
function VideoMedia({ media, title }) {
  const ref = useRef(null)
  const [started, setStarted] = useState(false)

  const start = () => {
    setStarted(true)
    ref.current.play()?.catch(() => {})
    ref.current.focus()
  }

  /* One clip at a time. */
  const pauseOthers = () => {
    document.querySelectorAll('.wk-video').forEach((v) => {
      if (v !== ref.current) v.pause()
    })
  }

  return (
    <div className={`wk-media${started ? ' is-playing' : ''}`}>
      <video
        ref={ref}
        className="wk-img wk-video"
        src={media.src}
        poster={media.poster}
        preload="none"
        playsInline
        controls={started}
        tabIndex={started ? 0 : -1}
        aria-label={media.alt || title}
        onPlay={pauseOthers}
        style={media.focus ? { objectPosition: media.focus } : undefined}
      />
      {!started && (
        <button type="button" className="wk-play" onClick={start} aria-label={`Play ${title}`}>
          <span className="wk-play-dot" aria-hidden="true">
            <Icon name="play" size={14} />
          </span>
        </button>
      )}
    </div>
  )
}

/* `before` under the line, `src` (the after) on the right of it. Drag or
   tap with a pointer; arrow keys, Home and End on the slider. */
function CompareMedia({ media, title, eager }) {
  const [pos, setPos] = useState(50)

  const follow = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    const next = ((e.clientX - box.left) / box.width) * 100
    setPos(Math.round(Math.min(Math.max(next, 0), 100)))
  }

  return (
    <div
      className="wk-media wk-compare"
      style={{ '--pos': `${pos}%` }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        follow(e)
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) follow(e)
      }}
    >
      <Picture media={media} src={media.src} alt={media.alt} eager={eager} />
      <Picture media={media} src={media.before} alt="" eager={eager} className="wk-before" />
      <span className="wk-tag wk-tag-before" aria-hidden="true">Before</span>
      <span className="wk-tag wk-tag-after" aria-hidden="true">After</span>
      <input
        type="range"
        className="wk-range"
        min="0"
        max="100"
        step="1"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Before and after: ${title}`}
        aria-valuetext={`${pos} percent before`}
      />
      <span className="wk-line" aria-hidden="true">
        <span className="wk-handle" />
      </span>
    </div>
  )
}
