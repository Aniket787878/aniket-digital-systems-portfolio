/* Demo: the website of a moving firm that does not exist. Pick what you have,
   watch the van fill, see van, crew and hours with the reasons, hold a date.
   Rules in estimate.js, packing in pack.js, drawings in Art.jsx and Van.jsx. */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { jumpTo } from '../../scroll/smooth.js'
import { ACCESS, DISTANCES, ITEMS, KINDS, VANS, diary, estimate, hoursText, maxOf, metres, planLoad, stepOf, volumeOf } from './estimate.js'
import { Thumb } from './Art.jsx'
import { Van } from './Van.jsx'
import './demo.css'

const STEPS = [['list', 'Your load'], ['access', 'Access'], ['estimate', 'Estimate'], ['date', 'Date']]
/* tall enough for the three questions to sit under the van */
const WIDE = '(min-width: 900px) and (min-height: 761px)'
const START = { from: 'stairs', to: 'lift', distance: 'city' }
const CUSTOMER = { name: 'Meera Kulkarni', phone: '00000 00000' }

const useWide = () => useSyncExternalStore(
  (change) => {
    const q = window.matchMedia(WIDE)
    q.addEventListener('change', change)
    return () => q.removeEventListener('change', change)
  },
  () => window.matchMedia(WIDE).matches
)

const longDay = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const shortDay = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const SLOT = { free: 'All day', am: 'Morning', pm: 'Afternoon', full: 'Full' }
const label = (list, id) => list.find(([key]) => key === id)[1]
/* "3 dining chairs", "1 sofa", and TV keeps its capitals */
const lower = (s) => (s.startsWith('TV') ? s : s[0].toLowerCase() + s.slice(1))
const counted = (id, n) => (n === 1 ? lower(ITEMS[id].name) : ITEMS[id].many)
const describe = (counts) => Object.entries(counts).filter(([, n]) => n > 0).map(([id, n]) => `${n} ${counted(id, n)}`).join(', ')

/* ---------- small section drawings for the two questions ---------- */
function Way({ how }) {
  return (
    <svg className="de-way" viewBox="0 0 72 52" aria-hidden="true" focusable="false">
      <path d="M2 48.5 H70" />
      {how === 'ground' && (
        <>
          <rect x="24" y="14" width="24" height="34" className="de-way-fill" />
          <path d="M18 14 L36 4 L54 14" />
          <circle cx="43" cy="32" r="1.6" />
        </>
      )}
      {how === 'lift' && (
        <>
          <rect x="18" y="4" width="36" height="44" />
          <rect x="23" y="15" width="13" height="33" className="de-way-fill" />
          <rect x="36" y="15" width="13" height="33" className="de-way-fill" />
          <path d="M28 11 L31 7 L34 11 Z M38 7 L41 11 L44 7 Z" className="de-way-ink" />
        </>
      )}
      {how === 'stairs' && <path d="M8 48 V39 H20 V30 H32 V21 H44 V12 H64 V48 Z" className="de-way-fill" />}
    </svg>
  )
}

function Choice({ legend, name, value, options, onChange, extra, compact }) {
  return (
    <fieldset className={`de-choice${compact ? ' de-compact' : ''}`}>
      <legend>{legend}</legend>
      <div>
        {options.map(([id, text]) => (
          <label key={id}>
            <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} />
            <span className="de-tile">
              {extra?.(id)}
              <span>{text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Answers({ answers, set, compact }) {
  const way = compact ? undefined : (id) => <Way how={id} />
  return (
    <div className="de-answers">
      <Choice legend="At the old place" name="from" value={answers.from} options={ACCESS} onChange={(v) => set({ ...answers, from: v })} extra={way} compact={compact} />
      <Choice legend="At the new place" name="to" value={answers.to} options={ACCESS} onChange={(v) => set({ ...answers, to: v })} extra={way} compact={compact} />
      <Choice legend="How far is it?" name="distance" value={answers.distance} options={DISTANCES} onChange={(v) => set({ ...answers, distance: v })} compact={compact} />
    </div>
  )
}

/* ---------- the van and its ruler ---------- */
const FULL = VANS.at(-1).holds

function Ruler({ volume, van }) {
  return (
    <div className="de-ruler" aria-hidden="true">
      <div className="de-track">
        <i style={{ width: `${Math.min(100, (volume / FULL) * 100)}%` }} />
        {VANS.map((v) => <b key={v.id} style={{ left: `${(v.upTo / FULL) * 100}%` }} />)}
      </div>
      <div className="de-scale">
        {VANS.map((v, i) => {
          const start = i ? VANS[i - 1].upTo : 0
          return (
            <span key={v.id} className={v.id === van.id ? 'de-on' : undefined} style={{ left: `${(start / FULL) * 100}%`, width: `${((v.upTo - start) / FULL) * 100}%` }}>
              {v.name.replace(' van', '')}
              <em>{v.upTo}</em>
            </span>
          )
        })}
      </div>
    </div>
  )
}

function Stage({ plan, volume, counts, mark, note, trip, setTrip, children }) {
  const van = VANS[plan.van]
  const trips = plan.trips.length
  const shown = Math.min(trip, trips - 1)
  const items = plan.trips[shown] || []
  const carried = trips > 1 ? items.reduce((m, p) => m + (p.w * p.h * p.d) / 1e6, 0) : volume
  const smaller = VANS[plan.van - 1]
  const why = !volume ? 'Nothing in the van yet'
    : trips > 1 ? `More than one ${van.name.toLowerCase()} can take safely`
      : smaller && volume <= smaller.upTo ? `These shapes will not all go in a ${smaller.name.toLowerCase()}`
        : `Booked up to ${van.upTo} cubic metres, so the load can be strapped`
  return (
    <section className="de-stage" aria-label="Your van">
      <div className="de-stage-in">
        <div className="de-stage-head">
          <h2>{van.name}</h2>
          <p aria-live="polite" aria-atomic="true" className="de-space">
            <strong>{metres(volume)}</strong>
            <span>{trips > 1 ? `cubic metres, ${trips} trips` : `of ${van.holds} cubic metres`}</span>
          </p>
        </div>
        <Van vanIndex={plan.van} items={items} mark={mark?.id} markFrom={mark?.from} words={volume ? `${van.name}, side view, loaded with ${describe(counts)}` : `${van.name}, side view, empty`} />
        {trips > 1 && (
          <div className="de-trips" role="group" aria-label="Which trip to show">
            {plan.trips.map((_, i) => <button key={i} type="button" aria-pressed={i === shown} onClick={() => setTrip(i)}>Trip {i + 1}</button>)}
          </div>
        )}
        <Ruler volume={carried} van={van} />
        <p className={`de-note${note ? ' de-moved' : ''}`} role="status">
          {note || why}
        </p>
        {children}
      </div>
    </section>
  )
}

/* ---------- page ---------- */
export default function Demo() {
  const wide = useWide()
  const [step, setStep] = useState('what')
  const [kind, setKind] = useState(null)
  const [peek, setPeek] = useState('home')
  const [counts, setCounts] = useState({})
  const [answers, setAnswers] = useState(START)
  const [hover, setHover] = useState(null)
  const [flash, setFlash] = useState(null)
  const [trip, setTrip] = useState(0)
  const [day, setDay] = useState(null)
  const [who, setWho] = useState(CUSTOMER)
  const [errors, setErrors] = useState({})
  const [until, setUntil] = useState(null)
  const [today] = useState(() => new Date())
  const heading = useRef(null)
  const before = useRef(step)

  const shownCounts = step === 'what' ? KINDS[peek].start : counts
  const plan = useMemo(() => planLoad(shownCounts), [shownCounts])
  const volume = volumeOf(shownCounts)
  const job = estimate(shownCounts, answers, plan)
  const days = diary(today, job.low >= 5)
  const picked = days.find((d) => d.id === day && d.can)
  const empty = !Object.values(counts).some(Boolean)

  /* Say so, and why, when the van changes size while things are being added. */
  const trips = plan.trips.length
  const [seen, setSeen] = useState({ step, van: plan.van, trips, note: '' })
  if (seen.step !== step || seen.van !== plan.van || seen.trips !== trips) {
    let note = ''
    if (seen.step === 'list' && step === 'list') {
      const was = VANS[seen.van]
      const name = VANS[plan.van].name.toLowerCase()
      if (trips !== seen.trips) note = trips > 1 ? `Too much for one van, so ${trips} trips.` : 'One trip is enough now.'
      else if (plan.van < seen.van) note = `A ${name} is enough now.`
      else if (volume > was.upTo) note = `Over ${was.upTo} cubic metres, so now a ${name}.`
      else note = `It will not all go in the ${was.name.toLowerCase()}. Now a ${name}.`
    }
    setSeen({ step, van: plan.van, trips, note })
  }

  useEffect(() => {
    if (before.current === step) return
    before.current = step
    jumpTo(0)
    heading.current?.focus({ preventScroll: true })
  }, [step])

  useEffect(() => {
    if (!flash) return undefined
    const t = setTimeout(() => setFlash(null), 1400)
    return () => clearTimeout(t)
  }, [flash])

  const go = (to) => {
    setErrors({})
    setHover(null)
    setFlash(null)
    setStep(to)
  }

  const choose = (id) => {
    if (id !== kind) {
      setKind(id)
      setCounts(KINDS[id].start)
      setDay(null)
      setTrip(0)
    }
    setPeek(id)
    go('list')
  }

  const change = (id, by) => {
    const next = Math.max(0, Math.min(maxOf(id), (counts[id] || 0) + by))
    setCounts({ ...counts, [id]: next })
    setFlash(by > 0 ? { id, from: counts[id] || 0 } : null)
    setErrors({})
  }

  const toAccess = () => (empty ? setErrors({ list: 'Add at least one thing first.' }) : go('access'))

  const hold = (event) => {
    event.preventDefault()
    const next = {}
    if (!picked) next.day = 'Pick a day first.'
    if (!who.name.trim()) next.name = 'Add your name, so we know who to ask for.'
    if (who.phone.replace(/\D/g, '').length < 10) next.phone = 'Add a mobile number with 10 digits.'
    setErrors(next)
    if (Object.keys(next).length) {
      const first = next.day ? '.de-days input:enabled' : next.name ? '#de-name' : '#de-phone'
      document.querySelector(first)?.focus()
      return
    }
    setUntil(new Date(Date.now() + 48 * 3600 * 1000))
    go('done')
  }

  const again = () => {
    setKind(null)
    setPeek('home')
    setCounts({})
    setAnswers(START)
    setDay(null)
    setWho(CUSTOMER)
    setTrip(0)
    go('what')
  }

  const at = STEPS.findIndex(([id]) => id === step)
  /* just added: only the new ones. Looked at: every one of that kind. */
  const mark = flash ? flash : hover ? { id: hover, from: 0 } : null

  return (
    <div className={`de de-at-${step}`}>
      <header className="de-top">
        <p className="de-logo">
          <svg viewBox="0 0 40 28" aria-hidden="true" focusable="false">
            <path d="M13 2 H39 V21 H13 Z M11 7 H6 L1 14 V21 H11 Z" />
            <circle cx="9" cy="23" r="4" />
            <circle cx="30" cy="23" r="4" />
          </svg>
          The moving firm
        </p>
        {at >= 0 && (
          <ol className="de-trail" aria-label={`Step ${at + 1} of ${STEPS.length}`}>
            {STEPS.map(([id, text], i) => (
              <li key={id} className={i < at ? 'de-past' : i === at ? 'de-now' : undefined} aria-current={i === at ? 'step' : undefined}>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        )}
        {at >= 0 && <p className="de-count" aria-hidden="true">Step {at + 1} of {STEPS.length}</p>}
      </header>

      {step !== 'done' && (
        <div className="de-body">
          <div className="de-panel">
            {step === 'what' && (
              <div className="de-enter">
                <h1 ref={heading} tabIndex={-1}>What are you moving?</h1>
                <p className="de-sub">See the van, the crew and the hours.</p>
                <ul className="de-kinds">
                  {Object.entries(KINDS).map(([id, k]) => (
                    <li key={id}>
                      <button type="button" className={peek === id ? 'de-peek' : undefined} onClick={() => choose(id)} onMouseEnter={() => setPeek(id)} onFocus={() => setPeek(id)}>
                        <span className="de-kind-name">{k.title}</span>
                        <span className="de-kind-hint">{k.hint}</span>
                        <span className="de-kind-size">{metres(volumeOf(k.start))} m³</span>
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12 H20 M13 5 L20 12 L13 19" /></svg>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {step === 'list' && (
              <div className="de-enter">
                <div className="de-title">
                  <h1 ref={heading} tabIndex={-1}>Add or take away</h1>
                  <button type="button" className="de-text" onClick={() => { setCounts({}); setErrors({}) }} disabled={empty}>Empty the van</button>
                </div>
                {KINDS[kind].rooms.map(([room, ids]) => (
                  <fieldset key={room} className="de-room">
                    <legend>{room}</legend>
                    <ul>
                      {ids.map((id) => {
                        const n = counts[id] || 0
                        const by = stepOf(id)
                        const one = by > 1 ? `${by} boxes` : `one ${lower(ITEMS[id].name)}`
                        return (
                          <li key={id} className={n ? 'de-has' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(id)} onPointerLeave={() => setHover(null)} onFocus={(e) => e.target.matches(':focus-visible') && setHover(id)} onBlur={() => setHover(null)}>
                            <Thumb type={id} />
                            <span className="de-name">{ITEMS[id].name}</span>
                            <span className="de-step">
                              <button type="button" aria-label={`Remove ${one}`} aria-disabled={!n} onClick={() => n && change(id, -by)}>
                                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10 H16" /></svg>
                              </button>
                              <output aria-label={`${ITEMS[id].name}: ${n}`}>{n}</output>
                              <button type="button" aria-label={`Add ${one}`} aria-disabled={n >= maxOf(id)} onClick={() => n < maxOf(id) && change(id, by)}>
                                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10 H16 M10 4 V16" /></svg>
                              </button>
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </fieldset>
                ))}
                <div className="de-actions">
                  {errors.list && <p className="de-error" role="alert">{errors.list}</p>}
                  <button type="button" className="de-back" onClick={() => go('what')}>Back</button>
                  <button type="button" className="de-go" onClick={toAccess}>Next: stairs and distance</button>
                </div>
              </div>
            )}

            {step === 'access' && (
              <div className="de-enter">
                <h1 ref={heading} tabIndex={-1}>Stairs or lift? How far?</h1>
                <Answers answers={answers} set={setAnswers} />
                <div className="de-actions">
                  <button type="button" className="de-back" onClick={() => go('list')}>Back</button>
                  <button type="button" className="de-go" onClick={() => go('estimate')}>See the estimate</button>
                </div>
              </div>
            )}

            {step === 'estimate' && (
              <div className="de-enter">
                <div aria-live="polite">
                  <h1 ref={heading} tabIndex={-1} className="de-hours">
                    <span>{job.low} to {job.high}</span> hours
                  </h1>
                  <dl className="de-crew">
                    <div>
                      <dt>Van</dt>
                      <dd>{job.van.name}{job.trips > 1 && `, ${job.trips} trips`}<small>{metres(job.volume)} of {job.van.holds * job.trips} cubic metres</small></dd>
                    </div>
                    <div>
                      <dt>Crew</dt>
                      <dd>{job.crew} people<small>{job.crewWhy}</small></dd>
                    </div>
                  </dl>
                  <h2 className="sr-only">Why it takes this long</h2>
                  <ul className="de-why">
                    {job.reasons.map((r, i) => (
                      <li key={r.id} className={r.hours ? undefined : 'de-nil'}>
                        <span>{r.text}</span>
                        <b>{i && r.hours ? '+ ' : ''}{r.hours ? hoursText(r.hours) : 'no extra'}</b>
                      </li>
                    ))}
                    <li className="de-sum"><span>Added up</span><b>{hoursText(job.total)}</b></li>
                  </ul>
                </div>
                {!wide && (
                  <>
                    <h2 className="de-h">Change an answer</h2>
                    <Answers answers={answers} set={setAnswers} compact />
                  </>
                )}
                <p className="de-fine">A person confirms the price in writing. <span>Sample rules.</span></p>
                <div className="de-actions">
                  <button type="button" className="de-back" onClick={() => go('access')}>Back</button>
                  <button type="button" className="de-go" onClick={() => go('date')}>Hold a date</button>
                </div>
              </div>
            )}

            {step === 'date' && (
              <form className="de-enter" onSubmit={hold} noValidate>
                <h1 ref={heading} tabIndex={-1}>Which day suits you?</h1>
                <p className="de-sub">{job.low >= 5 ? 'This job needs a whole day.' : 'A half day is enough for this job.'}</p>
                <fieldset className="de-days" aria-describedby={errors.day ? 'de-day-error' : undefined}>
                  <legend className="sr-only">Day for the move, next two weeks</legend>
                  {days.map((d) => (
                    <label key={d.id}>
                      <input type="radio" name="day" value={d.id} disabled={!d.can} checked={picked?.id === d.id} onChange={() => { setDay(d.id); setErrors({ ...errors, day: undefined }) }} aria-label={`${longDay(d.date)}, ${d.open === 'full' ? 'full' : d.short ? `${SLOT[d.open]} only, too short for this job` : `${SLOT[d.open]} free`}`} />
                      <span>
                        <small>{d.date.toLocaleDateString('en-GB', d.date.getDate() === 1 ? { month: 'short' } : { weekday: 'short' })}</small>
                        <strong>{d.date.getDate()}</strong>
                        <em>{d.short ? 'Too short' : SLOT[d.open]}</em>
                      </span>
                    </label>
                  ))}
                </fieldset>
                {errors.day && <p className="de-error" id="de-day-error" role="alert">{errors.day}</p>}
                <p className="de-picked" aria-live="polite">{picked ? `${longDay(picked.date)}, ${SLOT[picked.open].toLowerCase()}` : 'No day picked yet'}</p>
                <div className="de-fields">
                  {[['name', 'Your name', 'name', 'text'], ['phone', 'Mobile number', 'tel', 'tel']].map(([id, text, auto, type]) => (
                    <div key={id}>
                      <label htmlFor={`de-${id}`}>{text}</label>
                      <input id={`de-${id}`} type={type} autoComplete={auto} value={who[id]} aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `de-${id}-error` : undefined} onChange={(e) => { setWho({ ...who, [id]: e.target.value }); setErrors({ ...errors, [id]: undefined }) }} />
                      {errors[id] && <p className="de-error" id={`de-${id}-error`} role="alert">{errors[id]}</p>}
                    </div>
                  ))}
                </div>
                <div className="de-actions">
                  <button type="button" className="de-back" onClick={() => go('estimate')}>Back</button>
                  <button type="submit" className="de-go">Hold this date</button>
                </div>
              </form>
            )}
          </div>

          <Stage plan={plan} volume={volume} counts={shownCounts} mark={mark} note={seen.note} trip={trip} setTrip={setTrip}>
            {step === 'estimate' && wide && <Answers answers={answers} set={setAnswers} compact />}
          </Stage>
        </div>
      )}

      {step === 'done' && picked && (
        <div className="de-done">
          <div className="de-done-head">
            <h1 ref={heading} tabIndex={-1}>Your date is held</h1>
            <button type="button" className="de-back" onClick={() => go('date')}>Back</button>
            <button type="button" className="de-go" onClick={again}>Start again</button>
          </div>

          <section className="de-customer">
            <h2>What the customer sees</h2>
            <div className="de-slip">
              <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                <circle cx="24" cy="24" r="23" />
                <path d="M14 25 L21 32 L35 17" />
              </svg>
              <p className="de-slip-day">{longDay(picked.date)}</p>
              <p className="de-slip-slot">{SLOT[picked.open]}</p>
              <p className="de-slip-held"><b>Held for 48 hours</b>Until {shortDay(until)}, {until.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
              <p className="de-slip-call">A person will call you on <b>{who.phone}</b>.</p>
            </div>
          </section>

          <section className="de-firm">
            <h2>What the firm sees</h2>
            <div className="de-inbox">
              <div className="de-inbox-bar"><i /><i /><i /><span>Team inbox</span></div>
              <div className="de-inbox-body">
                <div className="de-mail">
                  <p className="de-mail-head">New <b>1</b></p>
                  <div>
                    <strong>{who.name}</strong>
                    <span>{KINDS[kind].title.replace(/^An? /, '').replace(/^\w/, (c) => c.toUpperCase())}, {shortDay(picked.date)}</span>
                    <span className="de-mail-now">Just now</span>
                  </div>
                </div>
                <article className="de-enquiry">
                  <header>
                    <h3>{who.name}</h3>
                    <p>{who.phone}</p>
                  </header>
                  <dl>
                    <div><dt>Date</dt><dd>{shortDay(picked.date)}, {SLOT[picked.open].toLowerCase()}</dd></div>
                    <div><dt>Van</dt><dd>{job.van.name}{job.trips > 1 && `, ${job.trips} trips`}</dd></div>
                    <div><dt>Crew</dt><dd>{job.crew} people</dd></div>
                    <div><dt>Hours</dt><dd>{job.low} to {job.high}</dd></div>
                    <div><dt>Old place</dt><dd>{label(ACCESS, answers.from)}</dd></div>
                    <div><dt>New place</dt><dd>{label(ACCESS, answers.to)}</dd></div>
                    <div><dt>Distance</dt><dd>{label(DISTANCES, answers.distance)}</dd></div>
                    <div><dt>Load</dt><dd>{metres(volume)} cubic metres</dd></div>
                  </dl>
                  <div className="de-mini">
                    {plan.trips.map((items, i) => <Van key={i} vanIndex={plan.van} items={items} dims={false} phantom={false} words={`${job.van.name} loaded${job.trips > 1 ? `, trip ${i + 1}` : ''}`} />)}
                  </div>
                  <ul className="de-list" aria-label="Everything in the van">
                    {Object.entries(counts).filter(([, n]) => n > 0).map(([id, n]) => (
                      <li key={id}><b>{n}</b> {counted(id, n)}</li>
                    ))}
                  </ul>
                  <p className="de-nothing">Nothing left to ask.</p>
                </article>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
