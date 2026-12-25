import { useEffect, useRef, useState } from 'react'
import { clock, initials, person } from './data.js'

/* The chosen time, kept large while the last two forms are filled in. */
export function Chosen({ slot, day, first }) {
  const p = person(slot.who)
  const { time, ap } = clock(slot.t)
  return (
    <div className="dc-chosen">
      <p className="dc-bigtime" data-k={slot.id}><span>{time}</span><small>{ap}</small></p>
      <p className="dc-bigday">{day.long}</p>
      <div className="dc-with">
        <span className="dc-face" aria-hidden="true">{initials(p.name)}</span>
        <p><b>{p.name}</b><span>{first ? 'Short first call, 15 minutes' : slot.mode === 'room' ? 'In person, 45 minutes' : 'Video, 45 minutes'}</span></p>
      </div>
    </div>
  )
}

export function Details({ form, setForm, onDone }) {
  const [errors, setErrors] = useState({})
  const name = useRef(null)
  const phone = useRef(null)
  const submit = (e) => {
    e.preventDefault()
    const bad = {}
    if (!form.name.trim()) bad.name = 'Enter your name.'
    if (form.phone.replace(/\D/g, '').length < 10) bad.phone = 'Enter a mobile number with at least 10 digits.'
    setErrors(bad)
    if (bad.name) name.current.focus()
    else if (bad.phone) phone.current.focus()
    else onDone()
  }
  const field = (key, label, ref, extra) => (
    <div className="dc-field">
      <label htmlFor={`dc-${key}`}>{label}</label>
      <input id={`dc-${key}`} ref={ref} value={form[key]} autoComplete="off" {...extra}
        aria-invalid={errors[key] ? 'true' : undefined} aria-describedby={errors[key] ? `dc-${key}-bad` : undefined}
        onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: '' }) }} />
      {errors[key] && <p className="dc-bad" id={`dc-${key}-bad`} role="alert">{errors[key]}</p>}
    </div>
  )
  return (
    <form className="dc-form" onSubmit={submit} noValidate>
      {field('name', 'Name', name, { type: 'text' })}
      {field('phone', 'Mobile number', phone, { type: 'tel', inputMode: 'tel' })}
      <p className="dc-note">Made-up details are filled in. Change them or go on.</p>
      <div className="dc-pay">
        <p><b>Test payment</b><span>No card is asked for.</span></p>
        <button type="submit" className="dc-main">Pay (test, nothing is charged)</button>
      </div>
    </form>
  )
}

const STATEMENTS = [
  'My name and mobile number are correct.',
  'The clinic may keep them to run my appointment.',
  'I know this booking is not for emergencies.'
]

/* Draws with mouse, finger or pen. Calls onInk with a picture of the
   signature once there is more than a dot, or null after Clear. */
function Pad({ onInk, invalid }) {
  const canvas = useRef(null)
  const pen = useRef({ down: false, x: 0, y: 0, length: 0, box: null })
  const [inked, setInked] = useState(false)

  useEffect(() => {
    const c = canvas.current
    const box = c.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    c.width = Math.round(box.width * dpr)
    c.height = Math.round(box.height * dpr)
    const g = c.getContext('2d')
    g.scale(dpr, dpr)
    Object.assign(g, { lineWidth: 2.6, lineCap: 'round', lineJoin: 'round', strokeStyle: '#10201f', fillStyle: '#10201f' })
  }, [])

  const at = (e) => {
    const c = canvas.current
    const box = c.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    return [(e.clientX - box.left) * (c.width / dpr / box.width), (e.clientY - box.top) * (c.height / dpr / box.height)]
  }
  const stretch = (x, y) => {
    const [l, t, r, b] = pen.current.box ?? [x, y, x, y]
    pen.current.box = [Math.min(l, x), Math.min(t, y), Math.max(r, x), Math.max(b, y)]
  }
  /* Only the drawn part, with thicker ink, so it still reads when small. */
  const picture = () => {
    const c = canvas.current
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const [l, t, r, b] = pen.current.box.map((v) => v * dpr)
    const pad = 6 * dpr
    const cut = document.createElement('canvas')
    cut.width = r - l + pad * 2
    cut.height = b - t + pad * 2
    const g = cut.getContext('2d')
    for (const [dx, dy] of [[0, 0], [2, 0], [0, 2], [2, 2], [-2, 0], [0, -2]]) g.drawImage(c, l - pad + dx, t - pad + dy, cut.width, cut.height, 0, 0, cut.width, cut.height)
    return cut.toDataURL()
  }
  const down = (e) => {
    if (e.button > 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const [x, y] = at(e)
    Object.assign(pen.current, { down: true, x, y })
    stretch(x, y)
  }
  const move = (e) => {
    const p = pen.current
    if (!p.down) return
    const [x, y] = at(e)
    const g = canvas.current.getContext('2d')
    g.beginPath()
    g.moveTo(p.x, p.y)
    g.lineTo(x, y)
    g.stroke()
    p.length += Math.hypot(x - p.x, y - p.y)
    p.x = x
    p.y = y
    stretch(x, y)
    if (!inked) setInked(true)
  }
  const up = () => {
    if (!pen.current.down) return
    pen.current.down = false
    if (pen.current.length > 40) onInk(picture())
  }
  const clear = () => {
    const c = canvas.current
    const g = c.getContext('2d')
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, c.width, c.height)
    g.restore()
    Object.assign(pen.current, { length: 0, box: null })
    setInked(false)
    onInk(null)
  }
  return (
    <>
      <div className={`dc-pad${invalid ? ' dc-wrong' : ''}`}>
        <canvas ref={canvas} role="img" aria-label="Signature box. Draw with a mouse, finger or pen."
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        {!inked && <span aria-hidden="true">Sign here with mouse, finger or pen</span>}
      </div>
      <button type="button" className="dc-link" onClick={clear}>Clear signature</button>
    </>
  )
}

export function Consent({ name, onDone }) {
  const [ticks, setTicks] = useState([false, false, false])
  const [ink, setInk] = useState(null)
  const [typing, setTyping] = useState(false)
  const [typed, setTyped] = useState('')
  const [tried, setTried] = useState(false)
  const form = useRef(null)
  const signed = typing ? typed.trim().length > 1 : Boolean(ink)
  const allTicked = ticks.every(Boolean)

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (!allTicked) form.current.querySelectorAll('input[type=checkbox]')[ticks.indexOf(false)].focus()
    else if (!signed) form.current.querySelector(typing ? '#dc-typed' : '.dc-switch').focus()
    else onDone(typing ? { typed: typed.trim() } : { ink })
  }

  return (
    <form className="dc-form" ref={form} onSubmit={submit} noValidate>
      <fieldset aria-describedby={tried && !allTicked ? 'dc-tick-bad' : undefined}>
        <legend className="sr-only">Please tick all three</legend>
        {STATEMENTS.map((text, i) => (
          <label className="dc-tick" key={text}>
            <input type="checkbox" checked={ticks[i]} aria-invalid={tried && !ticks[i] ? 'true' : undefined}
              onChange={(e) => setTicks(ticks.map((v, j) => (j === i ? e.target.checked : v)))} />
            <span>{text}</span>
          </label>
        ))}
        {tried && !allTicked && <p className="dc-bad" id="dc-tick-bad" role="alert">Tick all three to go on.</p>}
      </fieldset>
      <div className="dc-sign">
        <div className="dc-signhead">
          <p>Your signature</p>
          <button type="button" className="dc-link dc-switch" onClick={() => { setTyping(!typing); setInk(null); setTyped(typing ? '' : name) }}>
            {typing ? 'Draw it instead' : 'Type my name instead'}
          </button>
        </div>
        {typing ? (
          <div className="dc-field">
            <label htmlFor="dc-typed" className="sr-only">Type your full name as your signature</label>
            <input id="dc-typed" className="dc-typed" value={typed} autoComplete="off" onChange={(e) => setTyped(e.target.value)}
              aria-invalid={tried && !signed ? 'true' : undefined} />
          </div>
        ) : <Pad onInk={setInk} invalid={tried && !signed} />}
        {tried && !signed && <p className="dc-bad" role="alert">{typing ? 'Type your full name.' : 'Sign in the box, or type your name instead.'}</p>}
      </div>
      <button type="submit" className="dc-main">Sign and book</button>
    </form>
  )
}
