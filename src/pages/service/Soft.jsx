/* /software, one whole day: the list at eight, a form signed, who sees what,
   tomorrow's reminders, then what runs while everyone sleeps. */
import { useEffect } from 'react'
import { Close } from '../../components/Cta.jsx'
import { whatsappPrefill } from '../../data.js'
import { useSky } from '../../sky/useSky.js'
import { Actions, Ask, Others, Play, Swap, Veil } from './parts.jsx'
import './soft.css'

const TODAY = [
  ['10:00', 'Devika Rao', 'Ready'],
  ['11:30', 'Lata Pillai', 'Form to sign', 'Signed'],
  ['12:00', 'Arjun Kapoor', 'Unpaid'],
  ['3:00', 'Riya Menon', 'Note to check']
]
const TONE = { Ready: 'ok', Signed: 'ok', Unpaid: 'due', 'Form to sign': 'wait', 'Note to check': 'wait' }
const ROLES = [
  ['Client', 'Meera', ['My next visit', 'My forms', 'My bookings']],
  ['Therapist', 'Leela', ['My day', 'My clients', 'My notes']],
  ['Manager', 'Tara', ['All bookings', 'Team tasks', 'All invoices']]
]
const TOMORROW = [['11:30', 'Meera Kulkarni'], ['12:00', 'Arjun Kapoor'], ['4:30', 'Devika Rao']]
const NIGHT = [
  ['Nightly', 'Encrypted backup to a second machine.'],
  ['30 nights', 'Backups kept.'],
  ['Every 15 min', 'Security check, with alerts.'],
  ['Every update', 'Tested, with a saved copy to go back to.'],
  ['Admin', 'Reached only over a private network.']
]
const QUESTIONS = [
  ['Why not buy a ready-made tool?', 'Often you should, and I will say so on the call. Custom makes sense when a bought tool makes your team work around it.'],
  ['Who owns the code and the data?', 'You do. Everything runs on your own accounts and is set up in your name.'],
  ['Does it work on phones?', 'Yes. The clinic system installs on a phone or computer like a normal app, with notifications and no app store.'],
  ['Can it connect to what we already use?', 'Yes. Calendars, WhatsApp, payments, email and spreadsheets are the usual ones.']
]

function When({ at, ampm, title, tag }) {
  return (
    <div className="when">
      <div className="clock">{at}<small>{ampm}</small></div>
      <h2 className="h-sc">{title}</h2>
      <p className="tag">{tag}</p>
    </div>
  )
}

export default function Soft() {
  useSky(8, 18.3, window.innerWidth < 821 ? [[1.08, 0.2], [1.1, 0.06]] : [[0.96, 0.18], [0.97, 0.66]])
  /* The page is loaded lazily, so a /software#servers link lands here. */
  useEffect(() => {
    if (window.location.hash === '#servers') document.getElementById('servers').scrollIntoView()
  }, [])
  return (
    <div className="sv soft">
      <Veil />
      <section className="top">
        <div className="wrap">
          <h1 className="h-xl">One system your team opens every morning.</h1>
          <div className="cols">
            <div>
              <p className="lede">Calendar, records, bills and team, built around how you work.</p>
              <Actions slug="software" />
            </div>
            <Play className="list">
              <div className="pc today">
                <div className="head"><p><b>8:00 AM</b> Today</p><p className="k"><Swap a="3 waiting" b="2 waiting" /></p></div>
                <ul>
                  {TODAY.map(([time, name, was, now]) => (
                    <li key={name}>
                      <span className="time">{time}</span><b>{name}</b>
                      {now
                        ? <Swap a={<span className={`st ${TONE[was]}`}>{was}</span>} b={<span className={`st ${TONE[now]}`}>{now}</span>} />
                        : <span className={`st ${TONE[was]}`}>{was}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <span className="made">Clinic staff app, in daily use. Made-up data.</span>
            </Play>
          </div>
        </div>
      </section>

      <div className="moments">
        <section className="moment wrap">
          <When at="11:20" ampm="AM" title="Signed on a phone, then filed." tag="Consent forms. Made-up clinic." />
          <Play className="sign">
            <div className="pc phone">
              <p className="k">Consent form</p>
              <h3>Therapy sessions</h3>
              <div className="lines" aria-hidden="true"><i /><i /><i /><i /></div>
              <div className="pad">
                <svg viewBox="0 0 220 70" aria-hidden="true"><path pathLength="1" d="M12 50C30 8 44 8 40 40S52 62 66 34s18-8 14 10c14-20 24-22 22-4 12-14 22-12 20 2 14-10 24-8 36-8 14 0 22-10 42-18" /></svg>
                <span>Lata Pillai</span>
              </div>
              <span className="send">Sign and send</span>
            </div>
            <div className="pc file">
              <p className="k">Lata Pillai, file</p>
              <p className="row new"><b>Consent form</b><span>Signed, 11:20 AM</span></p>
              <p className="row"><b>Intake form</b><span>12 Dec</span></p>
              <p className="row"><b>Session notes</b><span>4</span></p>
            </div>
          </Play>
        </section>

        <section className="moment wrap">
          <When at="1:30" ampm="PM" title="Everyone sees only their part." tag="The lock is real, not a hidden button." />
          <Play className="roles">
            <div className="three">
              {ROLES.map(([role, who, items]) => (
                <div className="pc role" key={role}>
                  <h3>{role}</h3><p className="k">{who}</p>
                  <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
                  <p className="locked">The rest is locked</p>
                </div>
              ))}
            </div>
            <span className="made">Made-up people</span>
          </Play>
        </section>

        <section className="moment wrap">
          <When at="5:00" ampm="PM" title="Reminders go out the day before." tag="Clinic staff app. Made-up data." />
          <Play className="remind">
            <div className="pc queue">
              <p className="k">Tomorrow</p>
              <ul>
                {TOMORROW.map(([time, name]) => (
                  <li key={name}><span className="time">{time}</span><b>{name}</b>
                    <Swap a={<span className="st wait">Due</span>} b={<span className="st ok">Sent</span>} /></li>
                ))}
              </ul>
            </div>
            <div className="pc msg">
              <p className="k">On Meera’s phone</p>
              <p className="bubble">Hi Meera, a reminder: your session is tomorrow at 11:30 AM.</p>
            </div>
          </Play>
        </section>
      </div>

      <section className="servers wrap" id="servers">
        <div className="panel">
          <div>
            <div className="clock">2:31<small>AM</small></div>
            <h2 className="h-lg">What runs every night.</h2>
          </div>
          <Play className="runs">
            <ul>{NIGHT.map(([when, what], i) => <li key={when} style={{ '--i': i }}><b>{when}</b>{what}</li>)}</ul>
          </Play>
        </div>
      </section>

      <Ask list={QUESTIONS} />
      <Others links={[['/websites', 'Websites that take the booking'], ['/ai', 'AI that drafts and answers']]} />
      <Close placement="software" message={whatsappPrefill.software} />
    </div>
  )
}
