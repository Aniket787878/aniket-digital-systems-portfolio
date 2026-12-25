import { useEffect, useRef, useState } from 'react'

/* A reel that plays where it is. Nothing of the film is fetched before the
   tap; sound starts off; it stops when scrolled away. */
export default function Reel({ item }) {
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  const { media, title, status } = item

  useEffect(() => {
    const v = video.current
    const seen = new IntersectionObserver(([e]) => { if (e.intersectionRatio < 0.3) v.pause() }, { threshold: 0.3 })
    seen.observe(v)
    return () => seen.disconnect()
  }, [])

  const toggle = () => {
    const v = video.current
    if (v.paused) v.play().catch(() => setPlaying(false))
    else v.pause()
  }
  const onPlay = () => {
    setPlaying(true)
    setStarted(true)
    document.querySelectorAll('.work video').forEach((v) => v !== video.current && v.pause())
  }

  return (
    <figure className="reel">
      <span className="frame">
        <video ref={video} src={media.src} width={media.w} height={media.h} preload="none" playsInline loop muted={muted} onPlay={onPlay} onPause={() => setPlaying(false)} />
        {!started && <img src={media.poster} alt={media.alt} width={media.w} height={media.h} loading="lazy" decoding="async" />}
        <button type="button" className="play" aria-label={`${playing ? 'Pause' : 'Play'} the reel: ${title}`} onClick={toggle}>
          {!playing && <span className="disc" aria-hidden="true" />}
        </button>
        <button type="button" className="sound" onClick={() => setMuted((m) => !m)}>{muted ? 'Sound off' : 'Sound on'}</button>
      </span>
      <figcaption>
        <h2>{title}</h2>
        <p className="tag">{status}</p>
      </figcaption>
    </figure>
  )
}
