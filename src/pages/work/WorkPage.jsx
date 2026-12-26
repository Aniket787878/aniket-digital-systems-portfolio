import { Link, useSearchParams } from 'react-router-dom'
import { Close } from '../../components/Cta.jsx'
import { useSky } from '../../sky/useSky.js'
import { useDocumentTitle } from '../../useDocumentTitle.js'
import { work, workTypes } from '../../work.js'
import Frame from './Frame.jsx'
import Reel from './Reel.jsx'
import './work.css'

/* What sits side by side, per tab. A row shares one height: each piece is as
   wide as the shape of its picture asks. */
const ROWS = {
  all: [['therapist-pwa'], ['bill-tracker', 'reel-old-tapes'], ['reel-change-who-i-am', 'clinic-booking'], ['wellness-portal'], ['client-portal', 'instant-estimate'], ['shared-inbox', 'consent-signer'], ['appointment-desk']],
  software: [['therapist-pwa'], ['bill-tracker', 'shared-inbox'], ['wellness-portal'], ['consent-signer', 'appointment-desk']],
  websites: [['clinic-booking'], ['client-portal', 'instant-estimate']],
  reels: [['reel-old-tapes', 'reel-change-who-i-am']]
}
const TABS = [{ id: 'all', label: 'All' }, ...workTypes]
/* The first is true only while the pieces in use lead the list. */
const DAILY = 'Real work first, then the demos.'
const PLAIN = 'The work.'

const shape = (w) => (w.media.kind === 'video' ? w.media.w / w.media.h : w.ar || (w.tile ? w.tile[1] / w.tile[2] : w.media.w / w.media.h))

function rowsFor(tab) {
  const shown = work.filter((w) => tab === 'all' || w.type === tab)
  const rows = ROWS[tab].map((ids) => ids.map((id) => shown.find((w) => w.id === id)).filter(Boolean))
  /* A new piece with no place yet gets a row of its own. */
  const placed = new Set(ROWS[tab].flat())
  return [...rows, ...shown.filter((w) => !placed.has(w.id)).map((w) => [w])].filter((r) => r.length)
}

function Piece({ item, first }) {
  const { media } = item
  return (
    <Link to={item.to} className="piece">
      <Frame src={item.tile || [media.src, media.w, media.h]} small={item.small} phone={item.phone} ar={item.ar} alt={media.alt} eager={first} />
      <span className="cap">
        <h2>{item.title}</h2>
        <span className="line">{item.line}</span>
        <span className="tag">{item.status}{item.type === 'websites' && <span className="try">Try it</span>}</span>
      </span>
    </Link>
  )
}

export default function WorkPage() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('type')
  const tab = TABS.some((t) => t.id === asked) ? asked : 'all'
  const daily = tab === 'all' || tab === 'software'
  useDocumentTitle('Work · Aniket')
  useSky(9, 14)

  return (
    <div className="work">
      <header className="wrap head">
        {/* Both lines hold one place, so the tabs never move under a finger. */}
        <h1 className="h-xl">
          <span className={daily ? undefined : 'off'}>{DAILY}</span>
          <span className={daily ? 'off' : undefined}>{PLAIN}</span>
        </h1>
        <div className="tabs" role="group" aria-label="Show">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => tab !== t.id && setParams(t.id === 'all' ? {} : { type: t.id })}>{t.label}</button>
          ))}
        </div>
      </header>

      <div className={`wrap rows tab-${tab}`}>
        {rowsFor(tab).map((row, i) => (
          <div className="row" key={`${tab}-${row[0].id}`}>
            {row.map((w) => (
              <div className={`item ${w.type}`} key={w.id} style={{ '--grow': shape(w) }}>
                {w.media.kind === 'video' ? <Reel item={w} /> : <Piece item={w} first={i === 0} />}
              </div>
            ))}
          </div>
        ))}
      </div>

      <Close placement="work" />
    </div>
  )
}
