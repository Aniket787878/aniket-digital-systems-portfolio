import { useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { work, activeTypes } from '../work.js'
import { whatsappPrefill } from '../data.js'
import { StartCta, TalkCta } from '../components/FunnelCta.jsx'
import WorkTile from './projects/WorkTile.jsx'
import { planRows, aspectOf } from './projects/layout.js'
import { track } from '../analytics.js'
import { useDocumentTitle } from '../useDocumentTitle.js'
import './projects/work.css'

const TABS = [
  { id: 'all', label: 'All', count: work.length },
  ...activeTypes.map((t) => ({ ...t, count: work.filter((w) => w.type === t.id).length }))
]

/* Links shared before the type tabs used ?show=. The two groups of built
   things were software; anything else falls back to All. */
const OLD_SHOW = { live: 'software', demos: 'software' }

export default function ProjectsPage() {
  useDocumentTitle('Work · Aniket')
  const [params, setParams] = useSearchParams()
  const tabRefs = useRef({})

  const wanted = params.get('type') ?? OLD_SHOW[params.get('show')]
  const active = TABS.some((t) => t.id === wanted) ? wanted : 'all'
  const rows = planRows(active === 'all' ? work : work.filter((w) => w.type === active))

  function select(id) {
    if (id === active) return
    track('proj_tab', { tab: id })
    const next = new URLSearchParams(params)
    next.delete('show')
    if (id === 'all') next.delete('type')
    else next.set('type', id)
    setParams(next, { replace: true })
  }

  function onKeyDown(e) {
    const at = TABS.findIndex((t) => t.id === active)
    const to = {
      ArrowRight: (at + 1) % TABS.length,
      ArrowLeft: (at - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1
    }[e.key]
    if (to === undefined) return
    e.preventDefault()
    select(TABS[to].id)
    tabRefs.current[TABS[to].id]?.focus()
  }

  return (
    <section className="container page page-wide wk-page">
      <header className="wk-head">
        <h1 className="page-title">Work</h1>
        <p className="page-lede">Things I have built. Each one says what it is.</p>
      </header>

      <div className="wk-tabs" role="tablist" aria-label="Show work by type" onKeyDown={onKeyDown}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            ref={(el) => (tabRefs.current[tab.id] = el)}
            id={`wk-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={tab.id === active}
            aria-controls="wk-panel"
            tabIndex={tab.id === active ? 0 : -1}
            className="wk-tab"
            onClick={() => select(tab.id)}
          >
            {tab.label} <span className="wk-count">{tab.count}</span>
          </button>
        ))}
      </div>

      <div className="wk-grid" id="wk-panel" role="tabpanel" aria-labelledby={`wk-tab-${active}`}>
        {rows.map((row, r) =>
          row.kind === 'feature' ? (
            <FeatureRow key={row.items[0].id} row={row} eager={r === 0} />
          ) : (
            <div
              key={row.items[0].id}
              className="wk-line-row"
              style={{ '--sum': row.items.reduce((n, item) => n + aspectOf(item.media), 0) }}
            >
              {row.items.map((item) => (
                <WorkTile key={item.id} item={item} eager={r === 0} />
              ))}
            </div>
          )
        )}
      </div>

      <section className="case-cta projects-cta wk-close" aria-labelledby="projects-cta-title">
        <h2 className="case-cta-title" id="projects-cta-title">
          Want one of these for your business?
        </h2>
        <p className="case-cta-body">
          Pick a website, software or AI and answer a few plain questions. You see what fits and what
          it starts at.
        </p>
        <div className="case-cta-actions">
          <StartCta placement="projects-close" />
          <TalkCta placement="projects" message={whatsappPrefill.contact} whatsappLabel="Message me on WhatsApp" contactLabel="Start a conversation" />
        </div>
      </section>
    </section>
  )
}

/* One big tile and two small ones. The big one is first, or last when the
   row is mirrored, so reading and tab order match what is on screen. */
function FeatureRow({ row, eager }) {
  const big = row.mirrored ? row.items[2] : row.items[0]
  const small = row.mirrored ? row.items.slice(0, 2) : row.items.slice(1)
  const style = {
    '--ab': aspectOf(big.media),
    '--a1': aspectOf(small[0].media),
    '--a2': aspectOf(small[1].media)
  }
  const bigTile = (
    <div className="wk-big">
      <WorkTile item={big} eager={eager} />
    </div>
  )

  return (
    <div className="wk-feature-row">
      <div className={`wk-feature${row.mirrored ? ' wk-mirrored' : ''}`} style={style}>
        {!row.mirrored && bigTile}
        <div className="wk-stack">
          {small.map((item) => (
            <WorkTile key={item.id} item={item} eager={eager} />
          ))}
        </div>
        {row.mirrored && bigTile}
      </div>
    </div>
  )
}
