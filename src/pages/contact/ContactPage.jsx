import { PlanButton, WhatsAppLink } from '../../components/Cta.jsx'
import { site, whatsappPrefill } from '../../data.js'
import { useDocumentTitle } from '../../useDocumentTitle.js'
import { useSky } from '../../sky/useSky.js'
import { track } from '../../analytics.js'
import './contact.css'

/* Three ways in, one screen, no form: the form is /start. */
export default function ContactPage() {
  useDocumentTitle('Contact · Aniket')
  useSky(32, 34)
  return (
    <div className="contact">
      <div className="wrap cols">
        <h1 className="h-xl">Talk to the person who builds it.</h1>
        <div>
          <ul>
            <li><WhatsAppLink className="row" placement="contact" message={whatsappPrefill.contact} label={<><b>WhatsApp</b><span>{site.whatsapp}</span></>} /></li>
            <li>
              <a className="row" href={`mailto:${site.email}`} onClick={() => track('talk_click', { channel: 'email', placement: 'contact', path: window.location.pathname })}>
                <b>Email</b><span>{site.email}</span>
              </a>
            </li>
            <li><PlanButton placement="contact" /></li>
          </ul>
          <p className="lede">A reply within 24 hours, usually sooner.</p>
          <p className="tag">{site.location}</p>
        </div>
      </div>
    </div>
  )
}
