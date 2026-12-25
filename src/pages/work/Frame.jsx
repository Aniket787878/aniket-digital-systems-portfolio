import { useState } from 'react'

/* A picture in a frame on the sky. `src` and `small` (phone) are [url, w, h].
   The frame keeps its shape from --ar, so nothing jumps, and stays a plain
   tinted box while a picture is missing. */
export default function Frame({ src, small, alt, ar, eager = false, className = '' }) {
  const [gone, setGone] = useState(false)
  const [url, w, h] = src
  const style = { '--ar': ar || w / h, '--ar-s': small ? small[1] / small[2] : w / h }
  return (
    <span className={`frame ${className}`.trim()} style={style}>
      {!gone && (
        <picture>
          {small && <source media="(max-width: 820px)" srcSet={small[0]} width={small[1]} height={small[2]} />}
          <img src={url} alt={alt} width={w} height={h} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setGone(true)} />
        </picture>
      )}
    </span>
  )
}
