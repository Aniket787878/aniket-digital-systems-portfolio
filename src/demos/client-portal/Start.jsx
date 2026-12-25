/* The opening desk and the two questions. */
import { useEffect, useState } from 'react'
import { Paper, Thumb, Tick } from './Papers.jsx'
import { needs, whos, papers, listFor, labelOf } from './data.js'
import { reduced } from './motion.js'

/* Four papers on the desk. The passport is read once, to show the idea. */
function Fan() {
  const [lit, setLit] = useState(() => (reduced() ? 'all' : new Set()))
  useEffect(() => {
    if (reduced()) return
    const t = [
      setTimeout(() => setLit(new Set(['name'])), 1750),
      setTimeout(() => setLit('all'), 2250)
    ]
    return () => t.forEach(clearTimeout)
  }, [])
  return (
    <div className="dp-fan">
      <div className="dp-lay l-bank"><Paper kind="bank" /></div>
      <div className="dp-lay l-job"><Paper kind="job" /></div>
      <div className="dp-lay l-pass"><Paper kind="passport" lit={lit} /><span className="dp-scan once" aria-hidden="true" /></div>
      <div className="dp-lay l-photo"><Paper kind="photo" /></div>
      {/* What was read off the passport, as it will sit in the checklist. */}
      {lit === 'all' && (
        <ul className="dp-found">
          {papers.passport.checks.map(([key, , value]) => <li key={key}><Tick />{value}</li>)}
        </ul>
      )}
    </div>
  )
}

export function Opening({ go }) {
  return (
    <section className="dp-open">
      <div className="dp-open-text">
        <h1 data-head tabIndex={-1}><span>Know what is missing.</span> <span>Send it by phone.</span></h1>
        <button className="dp-go" onClick={() => go({ step: 'need' })}>Start as a client</button>
      </div>
      <Fan />
    </section>
  )
}

export function Intake({ s, go }) {
  const first = s.step === 'need'
  const options = first ? needs : whos
  const chosen = first ? s.need : s.who
  const [peek, setPeek] = useState(null)
  const need = first ? peek || s.need || 'work' : s.need
  const who = first ? 'me' : peek || s.who || 'me'

  const pick = (id) => {
    setPeek(null)
    if (first) return go({ need: id, step: 'who', ...(id !== s.need && { signed0: true }) })
    go({ who: id, step: 'list', shown: null, ...(id !== s.who && { signed0: true }) })
  }

  return (
    <section className="dp-intake">
      <div className="dp-ask">
        <button className="dp-back" onClick={() => go({ step: first ? 'open' : 'need' })}><span aria-hidden="true">&larr;</span> Back</button>
        <fieldset key={s.step}>
          <legend>
            <h1 data-head tabIndex={-1}>{first ? 'What do you need?' : 'Who is applying?'}</h1>
            <span className="dp-count">Question {first ? 1 : 2} of 2</span>
          </legend>
          {options.map((o) => (
            <button
              key={o.id}
              className="dp-choice"
              aria-pressed={chosen === o.id}
              onClick={() => pick(o.id)}
              onPointerEnter={() => setPeek(o.id)}
              onFocus={() => setPeek(o.id)}
            >
              {o.label}
              <span aria-hidden="true">&rarr;</span>
            </button>
          ))}
        </fieldset>
      </div>
      <div className="dp-preview">
        <h2>{labelOf(needs, need)}{first ? '' : `, ${labelOf(whos, who).toLowerCase()}`}: {listFor(need, who).length} papers</h2>
        <ul style={{ '--cols': listFor(need, who).length === 4 ? 4 : 3, '--cols-s': listFor(need, who).length === 4 ? 2 : 3 }}>
          {listFor(need, who).map((id, i) => (
            <li key={id} style={{ '--i': i }}>
              <Thumb kind={papers[id].kind} />
              <span>{papers[id].name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
