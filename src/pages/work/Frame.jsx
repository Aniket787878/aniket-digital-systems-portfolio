import { useState } from 'react'

/* A picture in a frame on the sky. `src`, `small` (820px and under) and
   `phone` (600px and under) are [url, w, h].
   The frame keeps its shape from --ar, so nothing jumps, and stays a plain
   tinted box while a picture is missing. */
export default function Frame({ src, small, phone, alt, ar, eager = false, className = '' }) {
  const [gone, setGone] = useState(false)
  const [url, w, h] = src
  const style = { '--ar': ar || w / h, '--ar-s': small ? small[1] / small[2] : w / h, '--ar-p': phone && phone[1] / phone[2] }
  return (
    <span className={`frame ${className}`.trim()} style={style}>
      {!gone && (
        <picture>
          {phone && <source media="(max-width: 600px)" srcSet={phone[0]} width={phone[1]} height={phone[2]} />}
          {small && <source media="(max-width: 820px)" srcSet={small[0]} width={small[1]} height={small[2]} />}
          <img src={url} alt={alt} width={w} height={h} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setGone(true)} />
        </picture>
      )}
    </span>
  )
}
