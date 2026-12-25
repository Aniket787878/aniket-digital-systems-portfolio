import { Link } from 'react-router-dom'
import { plan, vows, whatsappPrefill } from '../data.js'
import { whatsappHref } from '../whatsapp.js'
import { track } from '../analytics.js'

/* The site's one action, and WhatsApp as the quiet second. `placement` says
   where it was tapped. */
export function PlanButton({ placement, short = false, className = '' }) {
  return (
    <Link to={plan.path} className={`btn ${className}`.trim()} onClick={() => track('cta_click', { placement })}>
      {short ? plan.short : plan.label}
    </Link>
  )
}

export function WhatsAppLink({ placement, message = whatsappPrefill.hero, label = 'Or WhatsApp', className = 'wa' }) {
  return (
    <a
      className={className}
      href={whatsappHref(message)}
      target="_blank"
      rel="noreferrer"
      onClick={() => track('talk_click', { channel: 'whatsapp', placement, path: window.location.pathname })}
    >
      {label}
    </a>
  )
}

/* The last thing on every page. */
export function Close({ title = 'Tell us how your day runs.', placement = 'close', message = whatsappPrefill.close }) {
  return (
    <section className="end">
      <div className="wrap">
        <h2>{title}</h2>
        <div className="act">
          <PlanButton placement={placement} />
          <WhatsAppLink placement={placement} message={message} />
        </div>
        <p className="tag free">{plan.promise}</p>
        <div className="vow">{vows.map((v) => <span key={v}>{v}</span>)}</div>
      </div>
    </section>
  )
}
