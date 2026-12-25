/* The checklist, the phone capture and the reading moment. */
import { useEffect, useRef, useState } from 'react'
import { Paper, Thumb, Tick } from './Papers.jsx'
import { papers, listFor, lower, stateWord } from './data.js'
import { reduced, WAIT, SCAN, FLY } from './motion.js'
import { jumpTo } from '../../scroll/smooth.js'

/* While a sheet is being read: light each field as the line reaches it, then
   fly its value into the slot in the list. */
function useReading(ref, id, bad) {
  const [seen, setSeen] = useState({ id: null, lit: [], in: [] })
  useEffect(() => {
    if (!id || bad || reduced()) return
    const root = ref.current
    const timers = []
    const chips = []
    const add = (list, key) => setSeen((v) => {
      const base = v.id === id ? v : { id, lit: [], in: [] }
      return { ...base, [list]: [...base[list], key] }
    })
    const sheet = root.querySelector('.dp-stage .dp-sheet')
    /* On a phone, bring the sheet to the top so the values land in view.
       Timed after the step's own jump to the top. */
    if (window.matchMedia('(max-width: 920px)').matches) {
      timers.push(setTimeout(() => jumpTo(sheet.getBoundingClientRect().top + window.scrollY - 14), 80))
    }
    const box = sheet.getBoundingClientRect()
    papers[id].checks.forEach(([key, , value], i) => {
      const field = sheet.querySelector(`[data-f="${key}"]`)
      const r = field.getBoundingClientRect()
      const at = WAIT + SCAN * Math.min(1, Math.max(0, (r.top + r.height / 2 - box.top) / box.height))
      timers.push(setTimeout(() => {
        add('lit', key)
        const slot = root.querySelector(`[data-slot="${key}"]`)
        const from = field.getBoundingClientRect()
        const to = slot.getBoundingClientRect()
        const chip = document.createElement('span')
        chip.className = 'dp-chip'
        chip.textContent = value
        chip.setAttribute('aria-hidden', 'true')
        chip.style.left = `${from.left}px`
        chip.style.top = `${from.top + from.height / 2 - 16}px`
        root.appendChild(chip)
        chips.push(chip)
        /* Never off the screen: a wide chip starting near the right edge. */
        const max = document.documentElement.clientWidth - 8 - chip.offsetWidth
        const x = Math.min(from.left, max)
        chip.style.left = `${x}px`
        const dx = to.left - 10 - x
        const dy = to.top + to.height / 2 - (from.top + from.height / 2)
        chip.animate(
          [
            { transform: 'translate(0, 0) scale(.9)', opacity: 0 },
            { transform: 'translate(0, -10px) scale(1.06)', opacity: 1, offset: 0.22 },
            { transform: `translate(${dx}px, ${dy}px) scale(1)`, opacity: 1 }
          ],
          { duration: FLY, delay: i * 40, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both' }
        ).onfinish = () => {
          chip.remove()
          add('in', key)
        }
      }, at))
    })
    return () => {
      timers.forEach(clearTimeout)
      chips.forEach((c) => c.remove())
    }
  }, [ref, id, bad])
  return seen.id === id ? seen : { lit: [], in: [] }
}

export default function Work({ s, go, send }) {
  const ref = useRef(null)
  const list = listFor(s.need, s.who)
  const st = (id) => s.st[id] || 'send'
  const reading = list.find((id) => st(id) === 'reading')
  const next = list.find((id) => st(id) !== 'read')
  const current = reading || (list.includes(s.shown) ? s.shown : next || list[list.length - 1])
  const status = st(current)
  const capture = s.step === 'capture'
  const bad = current === 'bank' && s.tries === 1
  const seen = useReading(ref, reading, bad)
  const read = list.filter((id) => st(id) === 'read').length
  const cut = current === 'bank' && (status === 'again' || (status === 'reading' && bad))
  const doc = papers[current]

  if (capture) {
    const miss = current === 'bank' && s.tries === 0
    return (
      <section className="dp-work is-capture" ref={ref}>
        <div className="dp-head">
          <button className="dp-back" onClick={() => go({ step: 'list' })}><span aria-hidden="true">&larr;</span> Back</button>
          <h1 data-head tabIndex={-1}>Send your {lower(current)}</h1>
          <p className="dp-lede">All four corners inside the marks.</p>
        </div>
        <div className="dp-desk">
          <div className="dp-phone">
            <div className="dp-view">
              <div className={`dp-frame is-${doc.shape}`}>
                <div className={`dp-shot${miss ? ' off' : ''}`}><Paper kind={doc.kind} /></div>
                <i className="c1" /><i className="c2" /><i className="c3" /><i className="c4" />
              </div>
            </div>
            <button className="dp-use" onClick={() => send(current)}>Use the sample paper</button>
          </div>
        </div>
      </section>
    )
  }

  const lit = status === 'read' || (status === 'reading' && reduced() && !bad) ? 'all' : new Set(seen.lit)
  const behind = list.filter((id) => id !== current).slice(0, 2)

  let action = null
  if (!reading) {
    if (status === 'again') action = <button className="dp-go red" onClick={() => go({ step: 'capture', shown: current })}>Send it again</button>
    else if (status === 'send') action = <button className="dp-go" onClick={() => go({ step: 'capture', shown: current })}>Send {lower(current)}</button>
    else if (next) action = <button className="dp-go" onClick={() => go({ step: 'capture', shown: next })}>{st(next) === 'again' ? `Send ${lower(next)} again` : `Next: ${lower(next)}`}</button>
    else action = <button className="dp-go" onClick={() => go({ step: s.paid ? 'case' : 'sign' })}>{s.paid ? 'See where my case is' : 'Sign and pay'}</button>
  }

  return (
    <section className={`dp-work${reading ? ' is-reading' : ''}`} ref={ref}>
      <div className="dp-head">
        <button className="dp-back" onClick={() => go({ step: 'who' })}><span aria-hidden="true">&larr;</span> Back</button>
        <h1 data-head tabIndex={-1}>Your papers</h1>
        <div className="dp-progress">
          <p><b>{read}</b> of {list.length} read</p>
          <span aria-hidden="true">{list.map((id) => <i key={id} className={st(id)} />)}</span>
        </div>
      </div>

      <div className="dp-desk">
        <div className={`dp-stage is-${doc.shape} ${status}`} key={current}>
          {behind.map((id, i) => <Thumb key={id} kind={papers[id].kind} className={`dp-behind b${i}`} />)}
          <div className="dp-top-sheet">
            <Paper kind={doc.kind} lit={lit} cut={cut} mark={status === 'again'} />
            {status === 'reading' && <span className="dp-scan" aria-hidden="true" />}
          </div>
        </div>
        <div className="dp-act">
          {action || <p className="dp-busy">Reading your {lower(current)}</p>}
        </div>
      </div>

      <ol className="dp-list">
        {list.map((id) => {
          const state = st(id)
          const on = id === current
          return (
            <li key={id} className={`${state}${on ? ' on' : ''}`} data-paper={id} data-state={state}>
              <button className="dp-row" aria-current={on || undefined} aria-disabled={!!reading && !on} onClick={() => !reading && go({ shown: id })}>
                <Thumb kind={papers[id].kind} />
                <span className="dp-rname">{papers[id].name}</span>
                <span className="dp-state">{state === 'read' && <Tick />}{stateWord[state]}</span>
              </button>
              {on && state === 'again' && (
                <div className="dp-fix">
                  <p>Not readable: a corner is cut off.</p>
                  <p>Send it again with all four corners showing.</p>
                </div>
              )}
              {on && state !== 'again' && (
                <ul className="dp-finds">
                  {papers[id].checks.map(([key, label, value]) => {
                    const done = state === 'read' || seen.in.includes(key) || (state === 'reading' && reduced() && !bad)
                    return (
                      <li key={key} className={done ? 'done' : ''}>
                        {done ? <Tick /> : <span className="dp-hole" aria-hidden="true" />}
                        <span data-slot={key}>{done ? value : label}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
