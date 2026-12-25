/* Sign and pay (a test, no card), then where the case is. */
import { useRef } from 'react'
import { Thumb } from './Papers.jsx'
import { syncScroll } from '../../scroll/smooth.js'
import { papers, needs, whos, labelOf, listFor, mainPaper, lower, long, short, workdays, TODAY, toPath } from './data.js'

export function Signature({ s }) {
  if (s.typing && s.typed.trim()) return <span className="dp-typed">{s.typed}</span>
  return (
    <svg className="dp-strokes" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d={toPath(s.strokes)} />
    </svg>
  )
}

function Pad({ s, go, error }) {
  const svg = useRef(null)
  const down = useRef(false)
  const point = (e) => {
    const r = svg.current.getBoundingClientRect()
    const k = Math.min(r.width / 600, r.height / 200)
    return [
      Math.round((e.clientX - r.left - (r.width - 600 * k) / 2) / k),
      Math.round((e.clientY - r.top - (r.height - 200 * k) / 2) / k)
    ]
  }
  const start = (e) => {
    if (e.button > 0 || s.paid) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    down.current = true
    const p = point(e)
    go((v) => ({ strokes: [...v.strokes, [p]], error: false }))
  }
  const move = (e) => {
    if (!down.current) return
    const p = point(e)
    go((v) => ({ strokes: [...v.strokes.slice(0, -1), [...v.strokes[v.strokes.length - 1], p]] }))
  }
  const stop = () => { down.current = false }
  return (
    <svg
      ref={svg}
      className={`dp-pad${error ? ' err' : ''}`}
      viewBox="0 0 600 200"
      role="img"
      aria-label="Signature box. Draw with a mouse, finger or pen, or choose Type my name instead."
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <path d={toPath(s.strokes)} />
    </svg>
  )
}

export function Sign({ s, go }) {
  const list = listFor(s.need, s.who)
  const read = list.filter((id) => s.st[id] === 'read').length
  const what = labelOf(needs, s.need).toLowerCase()

  const pay = () => {
    if (!s.signed) {
      go({ error: true })
      const to = document.querySelector(s.typing ? '#dp-name' : '#dp-type')
      to?.focus({ preventScroll: true })
      to?.scrollIntoView({ block: 'center', behavior: 'instant' })
      syncScroll()
      return
    }
    go({ paid: true, paying: true, error: false })
  }

  return (
    <section className="dp-signing">
      <div className="dp-head">
        <button className="dp-back" onClick={() => go({ step: 'list' })}><span aria-hidden="true">&larr;</span> Back</button>
        <h1 data-head tabIndex={-1}>Sign, then pay</h1>
      </div>

      <div className="dp-desk">
        <article className="dp-agree">
          <p className="dp-serif dp-letterhead" aria-hidden="true">The firm</p>
          <h2 className="dp-serif">Agreement</h2>
          <p className="dp-soft">Between Arjun Kapoor and the firm, {long(TODAY)}</p>
          <p>
            I ask the firm to prepare and send my {what} file. The papers I sent are mine and are true.
            The firm will tell me if it needs anything else. The visa office makes the decision.
          </p>
          <fieldset>
            <legend>Your signature</legend>
            {s.typing ? (
              <div className={`dp-typebox${s.error ? ' err' : ''}`}>
                <label htmlFor="dp-name">Type your full name</label>
                <input id="dp-name" value={s.typed} maxLength={40} autoComplete="off" disabled={s.paid} onChange={(e) => go({ typed: e.target.value, error: false })} />
              </div>
            ) : (
              <Pad s={s} go={go} error={s.error} />
            )}
            <p className="dp-signer"><span>Arjun Kapoor</span><span>{long(TODAY)}</span></p>
            <p className="dp-err" role="alert">{s.error ? 'Sign in the box, or type your name.' : ''}</p>
            {!s.paid && (
              <div className="dp-padacts">
                <button className="dp-link" id="dp-type" onClick={() => go({ typing: !s.typing, error: false })}>
                  {s.typing ? 'Draw it instead' : 'Type my name instead'}
                </button>
                <button className="dp-link" onClick={() => go({ strokes: [], typed: '', error: false })}>Clear signature</button>
              </div>
            )}
          </fieldset>
          {s.paid && <span className="dp-stamp">Signed</span>}
        </article>
      </div>

      <div className="dp-pay">
        <ul>
          <li className="done"><span>Papers</span><b>{read} of {list.length} read</b></li>
          <li className={s.signed ? 'done' : ''}><span>Signature</span><b>{s.signed ? 'Signed' : 'To sign'}</b></li>
          <li className={s.paid ? 'done' : ''}><span>Payment</span><b>{s.paid ? 'Test done' : 'To pay'}</b></li>
        </ul>
        {s.paid && !s.paying
          ? <button className="dp-go" onClick={() => go({ step: 'case' })}>See where my case is</button>
          : <button className="dp-go" onClick={pay} disabled={s.paying}>{s.paying ? 'Paid. Nothing was charged.' : 'Pay (test, nothing is charged)'}</button>}
      </div>
    </section>
  )
}

export function Case({ s, go, reset }) {
  const list = listFor(s.need, s.who)
  const doc = lower(mainPaper(s.need))
  const stages = [
    ['Everything is in', short(TODAY), 'done'],
    [`We check your ${doc}`, `by ${short(workdays(3))}`, 'now'],
    ['We send your file', `by ${short(workdays(7))}`, ''],
    ['The visa office replies', 'They set the date', '']
  ]
  return (
    <section className="dp-case">
      <div className="dp-case-head">
        <button className="dp-back" onClick={() => go({ step: 'sign' })}><span aria-hidden="true">&larr;</span> Back</button>
        <h1 data-head tabIndex={-1}>Where is my case?</h1>
        <p className="dp-answer">With the firm now.</p>
        <p className="dp-next">Next, we check your {doc}. Nothing to do for you.</p>
      </div>

      <ol className="dp-track">
        {stages.map(([what, when, state]) => (
          <li key={what} className={state} aria-current={state === 'now' ? 'step' : undefined}>
            <b>{when}</b>
            <i aria-hidden="true" />
            <span>{what}</span>
            {state && <em>{state === 'done' ? 'Done' : 'Now'}</em>}
          </li>
        ))}
      </ol>

      <div className="dp-file">
        <h2>Your file: {labelOf(needs, s.need).toLowerCase()}, {labelOf(whos, s.who).toLowerCase()}</h2>
        <ul>
          {list.map((id) => (
            <li key={id} data-paper={id} data-state={s.st[id]}>
              <Thumb kind={papers[id].kind} />
              <span>{papers[id].name}</span>
            </li>
          ))}
          <li className="dp-filesign">
            <div><Signature s={s} /></div>
            <span>Signed agreement</span>
          </li>
        </ul>
      </div>

      <div className="dp-after">
        <button className="dp-go" onClick={() => go({ view: 'firm' })}>See the firm’s view</button>
        <button className="dp-link" onClick={reset}>Start again</button>
      </div>
    </section>
  )
}
