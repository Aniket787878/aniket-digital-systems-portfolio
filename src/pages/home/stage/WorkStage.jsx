import { useRef, useState } from 'react'
import { activeTypes, stagePieces } from '../../../work.js'
import StageMedia from './StageMedia.jsx'

/* ---------------------------------------------------------------
   One large picture, one piece per type of work, real tabs under it
   (arrow keys, Home and End). A type with nothing to show has no tab
   (src/work.js `activeTypes`). Nothing changes by itself.
   --------------------------------------------------------------- */
export default function WorkStage() {
  const [at, setAt] = useState(0)
  const tabs = useRef([])
  const piece = stagePieces[at]

  const onKeyDown = (e) => {
    const n = stagePieces.length
    const next = { ArrowRight: (at + 1) % n, ArrowLeft: (at - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setAt(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="wf-stage">
      <div className="wf-stage-frame" data-anchor="stage">
        {stagePieces.map((p, i) => (
          <div
            key={p.id}
            className="wf-stage-panel"
            role="tabpanel"
            id={`wf-panel-${p.type}`}
            aria-labelledby={`wf-tab-${p.type}`}
            hidden={i !== at}
          >
            <StageMedia piece={p} eager={i === 0} />
          </div>
        ))}
      </div>

      <div className="wf-stage-bar">
        <div className="wf-tabs" role="tablist" aria-label="Type of work" data-clear="box">
          {activeTypes.map((type, i) => (
            <button
              key={type.id}
              ref={(el) => (tabs.current[i] = el)}
              type="button"
              role="tab"
              id={`wf-tab-${type.id}`}
              aria-controls={`wf-panel-${type.id}`}
              aria-selected={i === at}
              tabIndex={i === at ? 0 : -1}
              className="wf-tab"
              onClick={() => setAt(i)}
              onKeyDown={onKeyDown}
            >
              {type.label}
            </button>
          ))}
        </div>
        <p className="wf-caption" data-clear="text">
          {piece.title} &middot; {piece.status}
        </p>
      </div>
    </div>
  )
}
