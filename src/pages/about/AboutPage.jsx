/* /about, night turning into morning: who builds it, how a week goes, what is
   promised, and three things that are in use. */
import { Link } from 'react-router-dom'
import { Close } from '../../components/Cta.jsx'
import { useSky } from '../../sky/useSky.js'
import { useDocumentTitle } from '../../useDocumentTitle.js'
import { work } from '../../work.js'
import { Actions, Play, Veil } from '../service/parts.jsx'
import './about.css'

/* An example week, so "within 24 hours" has a shape. */
const WEEK = [
  ['Mon', '9 PM', 'You write', 'A few lines on WhatsApp'],
  ['Tue', 'by 9 PM', 'Your plan', 'One page, within 24 hours'],
  ['Wed', '', '', ''],
  ['Thu', '11 AM', 'A call', '15 minutes'],
  ['Fri', '', 'A date', 'In writing']
]
const PROMISES = [
  'Late? You don’t pay the second half.',
  'You own everything.',
  'On the care plan, a broken automation is fixed within 24 hours.'
]
const PIECES = ['therapist-pwa', 'bill-tracker', 'reel-old-tapes'].map((id) => work.find((w) => w.id === id))

export default function AboutPage() {
  useDocumentTitle('About Aniket')
  useSky(27, 32, [[0.96, 0.14], [0.975, 0.6]])
  return (
    <div className="sv about">
      <Veil />
      <section className="hello">
        <div className="wrap">
          <img src="/aniket.jpg" srcSet="/aniket-560.jpg 560w, /aniket.jpg 1120w" sizes="(max-width: 820px) 320px, 620px" width="1120" height="1400" alt="Aniket, looking to the side, in the dark." />
          <div>
            <h1 className="h-xl"><span>I’m Aniket.</span> <span>I build it and watch it.</span></h1>
            <p className="lede">Websites, software and AI. Based in India, working worldwide.</p>
            <p className="lede">I build and run a clinic staff app that is in daily use.</p>
            <Actions slug="about" />
          </div>
        </div>
      </section>

      <section className="goes">
        <div className="wrap">
          <h2 className="h-lg">From your message to a date.</h2>
          <Play className="weeks">
            <ol className="pc week">
              {WEEK.map(([day, at, what, how]) => (
                <li key={day} className={what ? undefined : 'free-day'}>
                  <span className="day">{day}</span>
                  {what && <span className="slot"><span className="at">{at}</span><b>{what}</b><span>{how}</span></span>}
                </li>
              ))}
            </ol>
            <span className="made">An example week</span>
          </Play>
        </div>
      </section>

      <section className="promises">
        <div className="wrap">
          <h2 className="h-lg">What you can hold me to.</h2>
          <ul>{PROMISES.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </section>

      <section className="real">
        <div className="wrap">
          <h2 className="h-lg">Built, and in use.</h2>
          <ul>
            {PIECES.map(({ id, title, status, media }) => (
              <li key={id} className={media.kind}>
                <Link to="/projects">
                  <span className="pc frame"><img src={media.poster ?? media.src} alt={media.alt} width={media.w} height={media.h} loading="lazy" /></span>
                  <b>{title}</b><span className="tag">{status}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="wa" to="/projects">See all the work</Link>
        </div>
      </section>

      <Close placement="about" title="Tell me how your day runs." />
    </div>
  )
}
