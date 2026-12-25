import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Close, PlanButton, WhatsAppLink } from '../components/Cta.jsx'
import { plan, seo } from '../data.js'
import { useDocumentTitle } from '../useDocumentTitle.js'
import { useDay } from './home/useDay.js'
import { Beds, Bills, Calendar, Note, Website } from './home/Scenes.jsx'
import './home/home.css'

/* One working day, morning to morning. Scroll is the clock (useDay.js). */
const LINES = [
  ['Every bed accounted for.', 'Wellness centre portal. Demo stage.'],
  ['The whole team on one page.', 'Clinic staff app. In daily use.'],
  ['The website books the visit.', 'Clinic website. Demo.', '/demos/clinic-booking'],
  ['The note is drafted. A person checks it.', 'Clinic staff app. In daily use.'],
  ['Bills read, sorted and added up.', 'Bill tracker. In use.']
]
const WAITING = [['Session notes to check', 2], ['New enquiries', 1], ['Forms to sign', 3], ['Unpaid invoices', 2], ['Late tasks', 1]]
const DAY = ['Enquiry on WhatsApp', 'Booking in a paper diary', 'Reminders by hand, often missed', 'Notes after closing', 'Invoices at month end']

export default function HomePage() {
  const ref = useRef(null)
  useDocumentTitle(seo.title)
  useDay(ref)
  return (
    <div className="home" ref={ref}>
      <section className="hero"><div className="wrap">
        <div className="side">
          <h1>Your whole business, in one system.</h1>
          <div>
            <p className="lede">Built around your day. Watched all night.</p>
            <div className="act"><PlanButton placement="hero" /><WhatsAppLink placement="hero" /></div>
            <p className="tag free">{plan.promise}</p>
          </div>
        </div>
        <div className="up">
          <div className="pc next"><p className="k">Next up</p><div className="big">3:00 PM</div><p>Riya Menon<span>In person</span></p></div>
          <div className="pc wait">
            <h2>Waiting for you <span>9</span></h2>
            <ul>{WAITING.map(([what, n]) => <li key={what} className={what === 'Late tasks' ? 'late' : undefined}>{what} <b>{n}</b></li>)}</ul>
          </div>
          <span className="made">Clinic staff app, in daily use. Made-up data.</span>
        </div>
      </div></section>

      <section className="day" aria-label="One working day"><div className="stage">
        <div>
          <div className="clock" aria-hidden="true"><span data-time="">8:30</span><small data-ampm="">AM</small></div>
          <div className="lines">
            {LINES.map(([title, tag, to], i) => (
              <div key={title} className={i === 0 ? 'on' : undefined}>
                <h2 className="h-sc">{title}</h2><p className="tag">{tag}</p>
                {to && <Link className="try" to={to}>Try it</Link>}
              </div>
            ))}
          </div>
        </div>
        <div className="scenes"><Beds /><Calendar /><Website /><Note /><Bills /></div>
      </div></section>

      <section className="night" id="servers"><div className="wrap">
        <div className="watch">
          <div><div className="clock"><span>2:31</span><small>AM</small></div><h2>Backed up.<br />You were asleep.</h2></div>
          <div className="win">
            <p className="k">Second machine</p><div className="big">30 <small>nights kept, locked</small></div>
            <div className="panes" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <i key={i} className={i === 29 ? 'new' : undefined} />)}</div>
            <span className="made">Drawing, not a live screen</span>
          </div>
        </div>
        <ul className="three"><li>Security check every 15 minutes.</li><li>Every update tested, with a saved copy to go back to.</li><li>Admin only over a private network.</li></ul>
        <div className="me">
          <img src="/aniket.jpg" srcSet="/aniket-560.jpg 560w, /aniket.jpg 1120w" sizes="(max-width: 820px) 320px, 440px" width="1120" height="1400" loading="lazy" alt="Aniket, looking to the side, in the dark." />
          <div><h2>If something looks wrong, Aniket gets the alert.</h2><p>The person you message is the person who builds it.</p></div>
        </div>
      </div></section>

      <section className="morn"><div className="wrap plan">
        <div>
          <div className="clock"><span>8:00</span><small>AM</small></div>
          <h2 className="h-sc">Your plan is in your inbox.</h2>
          <p className="tag">One page. What to fix first, and what to leave alone.</p>
        </div>
        <div className="pc sheet">
          <h3>Your day, on one page</h3><p className="k">Clinic, 8 staff</p>
          <ol className="steps">{DAY.map((s, i) => <li key={s} className={i === 2 ? 'bad' : undefined}>{s}</li>)}</ol>
          <dl><dt>Fix first</dt><dd>One calendar that sends its own reminders.</dd><dt>Leave alone</dt><dd>Your accounts software. It works.</dd></dl>
          <span className="made">Sample, made-up clinic</span>
        </div>
      </div></section>

      <Close />
    </div>
  )
}
