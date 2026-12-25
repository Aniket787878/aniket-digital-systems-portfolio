import { Link } from 'react-router-dom'
import { site, whatsappPrefill } from '../data.js'
import { track } from '../analytics.js'
import { WhatsAppLink } from './Cta.jsx'

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <span>Aniket. {site.location} I built this page too.</span>
        <nav className="foot-links" aria-label="Footer">
          <Link to="/contact">Contact</Link>
          <WhatsAppLink className="" label="WhatsApp" placement="footer" message={whatsappPrefill.footer} />
          <a href={`mailto:${site.email}`} onClick={() => track('talk_click', { channel: 'email', placement: 'footer', path: window.location.pathname })}>Email</a>
          <a href={site.github} target="_blank" rel="noreferrer">GitHub</a>
          <Link to="/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  )
}
