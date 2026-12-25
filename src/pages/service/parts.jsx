/* What the three service pages and About share. */
import { Link } from 'react-router-dom'
import { PlanButton, WhatsAppLink } from '../../components/Cta.jsx'
import { plan, whatsappPrefill } from '../../data.js'
import { useSeen } from './useSeen.js'
import './service.css'

/* Gets the class "go" once, when it comes into view. */
export function Play({ className = '', children }) {
  const [ref, seen] = useSeen()
  return <div ref={ref} className={`play ${className}${seen ? ' go' : ''}`}>{children}</div>
}

/* Two values on one spot: the first until the piece plays, then the second. */
export function Swap({ a, b }) {
  return <span className="sw"><i>{a}</i><i>{b}</i></span>
}

export function Actions({ slug }) {
  const placement = `${slug}-hero`
  return (
    <>
      <div className="act">
        <PlanButton placement={placement} />
        <WhatsAppLink placement={placement} message={whatsappPrefill[slug] ?? whatsappPrefill.hero} />
      </div>
      <p className="tag free">{plan.promise}</p>
    </>
  )
}

export function Ask({ list }) {
  return (
    <section className="ask">
      <div className="wrap">
        <h2 className="h-lg">Before you ask</h2>
        <div>{list.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div>
    </section>
  )
}

export function Others({ links }) {
  return (
    <nav className="others" aria-label="The other two areas">
      <div className="wrap">{links.map(([to, line]) => <Link key={to} to={to}>{line}</Link>)}</div>
    </nav>
  )
}

/* Sits between the sky and the page so text keeps its contrast at dusk and
   dawn, when the sky is half light and half dark. */
export function Veil() {
  return <div className="veil" aria-hidden="true" />
}
