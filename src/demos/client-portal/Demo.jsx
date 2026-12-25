/* A client portal for a small visa firm that does not exist. Two questions
   answered: what do you need from me, and where is my case. All state lives
   here so the client's view and the firm's view cannot drift apart. */
import { useCallback, useEffect, useRef, useState } from 'react'
import '@fontsource/instrument-serif/latin-400.css'
import './portal.css'
import { jumpTo } from '../../scroll/smooth.js'
import { papers, listFor } from './data.js'
import { reduced, READ_MS } from './motion.js'
import { Opening, Intake } from './Start.jsx'
import Work from './Work.jsx'
import { Sign, Case } from './Finish.jsx'
import Firm from './Firm.jsx'

const START = {
  view: 'client', step: 'open', need: null, who: null, shown: null,
  st: {}, tries: 0, strokes: [], typed: '', typing: false, paid: false, paying: false, error: false, said: ''
}

const hasSignature = (s) => (s.typing ? s.typed.trim().length > 1 : s.strokes.reduce((n, p) => n + p.length, 0) > 5)

export default function Demo() {
  const [state, setState] = useState(START)
  const s = { ...state, signed: hasSignature(state) }
  const root = useRef(null)
  const place = useRef(`${state.view} ${state.step}`)

  /* go({..}) or go((state) => ({..})). `signed0` means the list changed, so
     the agreement has to be signed again. */
  const go = useCallback((patch) => setState((v) => {
    const { signed0, ...p } = typeof patch === 'function' ? patch(v) : patch
    return { ...v, ...(signed0 && { strokes: [], typed: '', paid: false }), ...p }
  }), [])

  const reset = () => setState(START)

  const send = (id) => go((v) => ({
    step: 'list',
    shown: id,
    st: { ...v.st, [id]: 'reading' },
    tries: id === 'bank' ? v.tries + 1 : v.tries,
    said: ''
  }))

  const reading = listFor(s.need, s.who).find((id) => s.st[id] === 'reading')
  useEffect(() => {
    if (!reading) return
    const t = setTimeout(() => go((v) => {
      const bad = reading === 'bank' && v.tries === 1
      return {
        st: { ...v.st, [reading]: bad ? 'again' : 'read' },
        said: bad ? `${papers[reading].name}: send again. A corner is cut off.` : `${papers[reading].name}: read.`
      }
    }), reduced() ? 0 : READ_MS)
    return () => clearTimeout(t)
  }, [reading, go])

  useEffect(() => {
    if (!state.paying) return
    const t = setTimeout(() => go({ paying: false, step: 'case' }), reduced() ? 400 : 1300)
    return () => clearTimeout(t)
  }, [state.paying, go])

  /* A new screen starts at its top, with its heading focused. The switch
     keeps the focus, so arrow keys keep working on it. */
  useEffect(() => {
    const now = `${state.view} ${state.step}`
    if (place.current === now) return
    place.current = now
    jumpTo(0)
    if (document.activeElement?.name !== 'dp-view') root.current.querySelector('[data-head]')?.focus({ preventScroll: true })
  }, [state.view, state.step])

  const client = {
    open: <Opening go={go} />,
    need: <Intake s={s} go={go} />,
    who: <Intake s={s} go={go} />,
    list: <Work s={s} go={go} send={send} />,
    capture: <Work s={s} go={go} send={send} />,
    sign: <Sign s={s} go={go} />,
    case: <Case s={s} go={go} reset={reset} />
  }

  return (
    <div className="dp" ref={root} data-step={s.step} data-view={s.view}>
      <header className="dp-bar">
        <p className="dp-firmname">The firm{s.view === 'client' && s.step !== 'open' && <span>Arjun Kapoor</span>}</p>
        <fieldset className="dp-switch">
          <legend className="dp-only">View</legend>
          {[['client', 'Client'], ['firm', 'Firm']].map(([id, label]) => (
            <label key={id}>
              <input type="radio" name="dp-view" checked={s.view === id} onChange={() => go({ view: id })} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </header>
      <p className="dp-only" aria-live="polite">{s.said}</p>
      {s.view === 'firm' ? <Firm s={s} reset={reset} /> : client[s.step]}
    </div>
  )
}
