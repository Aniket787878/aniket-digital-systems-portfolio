import { Link } from 'react-router-dom'
import { services } from '../../../data.js'
import { useCurrency, inCurrency } from '../../../currency.js'
import { CurrencyToggle } from '../../../components/Pricing.jsx'
import './home.css'

/* The three areas in one slim row: name and where it starts. The full
   offers live on each area's own page. */
export default function ServicesRow() {
  const currency = useCurrency()

  return (
    <section className="wf-band wf-services" id="services" aria-labelledby="wf-services-title">
      <div className="container">
        <div className="wf-head">
          <h2 id="wf-services-title" className="stage-title wf-h2">
            Services
          </h2>
          <CurrencyToggle currency={currency} />
        </div>
        <ul className="wf-svc">
          {services.map((area) => (
            <li key={area.slug}>
              <Link to={area.path} className="wf-svc-link">
                <span className="wf-svc-name">{area.name}</span>
                <span className="wf-svc-from">From {inCurrency(area.from, currency)}</span>
                <span className="wf-svc-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
