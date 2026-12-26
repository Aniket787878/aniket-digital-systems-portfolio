/* /websites, midday. The first hour a website takes off your hands, the three
   demo sites, and the enquiry as your team gets it. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Close } from '../../components/Cta.jsx'
import { whatsappPrefill } from '../../data.js'
import { useSky } from '../../sky/useSky.js'
import { work } from '../../work.js'
import { Actions, Ask, Others, Play } from './parts.jsx'
import './web.css'

const VISIT = [
  ['1:02 PM', 'Read your hours', 'Open till 7 today'],
  ['1:03 PM', 'Picked a time', 'Thursday, 4:30 PM'],
  ['1:05 PM', 'Sent the details', 'Form and 2 photos'],
  ['1:06 PM', 'Got a reply', '“You are booked.”']
]

const DEMOS = [
  {
    id: 'clinic-booking', title: 'Finds the right free time.',
    chip: (
      <>
        <p className="k">After three answers</p>
        <ul className="ticks"><li>Trouble sleeping</li><li>Afternoons</li><li>In person</li></ul>
        <p className="found">Monday, 4:30 PM</p>
      </>
    )
  },
  {
    id: 'client-portal', title: 'Says what paper is missing.',
    chip: (
      <>
        <p className="k">Your visa file</p>
        <ul className="papers"><li>Passport <b>Read</b></li><li className="miss">Bank statement <b>Send again</b></li></ul>
      </>
    )
  },
  {
    id: 'instant-estimate', title: 'Fills the van, holds the date.',
    chip: (
      <>
        <p className="k">A one bedroom flat</p>
        <div className="load" aria-hidden="true"><i /></div>
        <p className="found">Medium van, 3 people</p>
        <p className="held">Saturday is held</p>
      </>
    )
  }
]

const QUESTIONS = [
  ['I already have a website. Can you fix it?', 'Often, yes. If only the enquiries go nowhere, wiring your form into your inbox and WhatsApp may be enough.'],
  ['Who owns the website and the domain?', 'You do. Domain, hosting and inbox are set up in your name, on your own accounts.'],
  ['Can it take bookings and payments?', 'Yes. Bookings can land on the calendar your team already checks, and payment can be taken in the same flow.'],
  ['What does the AI assistant do, if I add one?', 'It answers from your own information. When a person is needed, it hands over on WhatsApp or email with a short summary.']
]

/* A demo's picture: its own phone screen on a phone, where the laptop one is
   too small to read. A plain tinted box if the file is missing. */
function Shot({ item }) {
  const [gone, setGone] = useState(false)
  const { src, alt, w, h } = item.media
  const [phone, pw, ph] = item.phone
  return (
    <Link className="frame pc" to={item.to} tabIndex={-1}>
      <span className="box" style={{ '--phone': pw / ph }}>
        {!gone && (
          <picture>
            <source media="(max-width: 600px)" srcSet={phone} width={pw} height={ph} />
            <img src={src} alt={alt} width={w} height={h} loading="lazy" onError={() => setGone(true)} />
          </picture>
        )}
      </span>
    </Link>
  )
}

function Demo({ id, title, chip }) {
  const item = work.find((w) => w.id === id)
  return (
    <section className={`demo ${id}`}>
      <div className="wrap">
        <div className="demo-head">
          <h2 className="h-lg">{title}</h2>
          <div><span className="tag">{item.status}</span><Link className="wa" to={item.to}>Open the demo</Link></div>
        </div>
        <Play className="view">
          <Shot item={item} />
          <div className="pc chip">{chip}</div>
        </Play>
      </div>
    </section>
  )
}

export default function Web() {
  useSky(12, 15, [[0.95, 0.2], [0.04, 0.5]])
  return (
    <div className="sv web">
      <section className="top">
        <div className="wrap">
          <h1 className="h-xl">Websites that do the first hour of work.</h1>
          <p className="lede">Bookings, papers and enquiries reach your team complete.</p>
          <Actions slug="websites" />
          <Play className="lunch">
            <div className="pc">
              <p className="k">While you were at lunch</p>
              <ol className="run">
                {VISIT.map(([time, did, got], i) => (
                  <li key={time} style={{ '--i': i }}><span className="at">{time}</span><b>{did}</b><span className="got">{got}</span></li>
                ))}
              </ol>
            </div>
            <span className="made">One made-up visitor</span>
          </Play>
        </div>
      </section>

      {DEMOS.map((d) => <Demo key={d.id} {...d} />)}

      <section className="lands">
        <div className="wrap">
          <h2 className="h-lg">Every enquiry arrives complete.</h2>
          <p className="lede">And your visitor gets a reply at once.</p>
          <Play className="mail">
            <div className="pc inbox">
              <ul className="list">
                <li className="new"><b>Farah Sheikh</b><span>Just now</span></li>
                <li><b>Rohan Das</b><span>11:40 AM</span></li>
                <li><b>Asha Pillai</b><span>Yesterday</span></li>
              </ul>
              <div className="open">
                <h3>Farah Sheikh</h3>
                <dl>
                  <dt>Wants</dt><dd>First visit, Thursday 4:30 PM</dd>
                  <dt>About</dt><dd>Back pain from desk work</dd>
                  <dt>Reach on</dt><dd>WhatsApp</dd>
                  <dt>Attached</dt><dd>2 photos</dd>
                </dl>
                <p className="sent">Reply already sent to Farah</p>
              </div>
            </div>
            <span className="made">Made-up enquiries</span>
          </Play>
        </div>
      </section>

      <Ask list={QUESTIONS} />
      <Others links={[['/software', 'Software that runs the whole day'], ['/ai', 'AI that answers after hours']]} />
      <Close placement="websites" message={whatsappPrefill.websites} />
    </div>
  )
}
