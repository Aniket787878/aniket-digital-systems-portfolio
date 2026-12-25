import { useState } from 'react'
import { Link } from 'react-router-dom'
import { faq } from '../../../data.js'
import { useCurrency, inCurrency } from '../../../currency.js'
import './home.css'

/* The four a buyer asks first: cost, time, ownership, data. The words are
   data.js `faq`; the service pages show the full list. */
const ASKED = [
  'What does it cost?',
  'How long does a build take?',
  'Who owns the system afterwards?',
  'Is client data safe?'
]
const ITEMS = ASKED.map((q) => faq.find((item) => item.q === q)).filter(Boolean)

export default function Questions() {
  const currency = useCurrency()
  const [open, setOpen] = useState(null)

  return (
    <section className="wf-band wf-faq" id="faq" aria-labelledby="wf-faq-title">
      <div className="container wf-faq-grid">
        <div>
          <h2 id="wf-faq-title" className="stage-title wf-h2">
            Before you <span className="stage-serif">ask.</span>
          </h2>
          <Link to="/contact" className="wf-link">
            Ask me directly<span aria-hidden="true"> &rarr;</span>
          </Link>
        </div>
        <ul className="wf-qa">
          {ITEMS.map((item, i) => {
            const isOpen = open === i
            return (
              <li key={item.q}>
                <h3>
                  <button
                    type="button"
                    className="wf-q"
                    id={`wf-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`wf-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    {item.q}
                    <span className="wf-q-icon" aria-hidden="true">
                      {isOpen ? '\u2212' : '+'}
                    </span>
                  </button>
                </h3>
                <div className="wf-a" id={`wf-a-${i}`} role="region" aria-labelledby={`wf-q-${i}`} hidden={!isOpen}>
                  <p>{inCurrency(item.a, currency)}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
