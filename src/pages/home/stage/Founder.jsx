import { Link } from 'react-router-dom'
import { founder } from '../../../data.js'
import './home.css'

/* The one line about him; data.js holds only the longer paragraph. */
const LINE = 'You talk to me, from the first message to handover.'

/* public/aniket.jpg has a 560px copy beside it. */
const small = founder.photo.replace(/(\.\w+)$/, '-560$1')

export default function Founder() {
  return (
    <section className="wf-band wf-who" aria-labelledby="wf-who-title">
      <div className="container wf-who-grid">
        {founder.photo && (
          <img
            className="wf-who-photo"
            src={small}
            alt={founder.name}
            width="560"
            height="700"
            loading="lazy"
            decoding="async"
          />
        )}
        <div>
          <h2 id="wf-who-title" className="stage-title wf-h2">
            Who you deal with
          </h2>
          <p className="wf-who-name">
            <strong>{founder.name}</strong>
            <span>{founder.role}</span>
          </p>
          <p className="wf-who-line">{LINE}</p>
          <Link to="/about" className="wf-link">
            About me<span aria-hidden="true"> &rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
