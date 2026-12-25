import { useEffect, useRef, useState } from 'react'
import { PEOPLE, SLOTS, clock, initials, person, say } from './data.js'

const PATIENTS = ['Devika Rao', 'Arjun Kapoor', 'Lata Pillai', 'Meera Kulkarni', 'Sahil Verma', 'Nisha Iyer', 'Omar Sheikh', 'Farah Ali', 'Rohan Das']
const HOURS = 5
const SESSION = 45

/* The booked day as the staff see it: the booked person and two others,
   five hours around the booking. Other patients never sit on a time that
   the week still shows as free. */
function staffDay(slot) {
  const at = PEOPLE.findIndex((p) => p.id === slot.who)
  const cols = [...new Set([at, (at + 1) % PEOPLE.length, (at + 2) % PEOPLE.length])].sort((a, b) => a - b).map((i) => PEOPLE[i])
  const from = Math.min(Math.max(Math.floor(slot.t / 60) - 2, 9), 21 - HOURS) * 60
  const to = from + HOURS * 60
  let n = slot.day * 2
  return {
    from,
    cols: cols.map((p, c) => {
      const open = SLOTS.filter((s) => s.who === p.id && s.day === slot.day && s.id !== slot.id && s.t >= from && s.t + SESSION <= to)
      const taken = SLOTS.filter((s) => s.who === p.id && s.day === slot.day).map((s) => s.t)
      const booked = []
      for (let t = from + [0, 60, 30][c]; t + SESSION <= to && booked.length < 3; t += 15) {
        if ([...taken, ...booked.map((b) => b.t)].some((x) => Math.abs(x - t) < SESSION)) continue
        booked.push({ t, name: PATIENTS[n++ % PATIENTS.length] })
        t += 75
      }
      return { p, open, booked }
    })
  }
}

export default function Done({ slot, day, first, name, sign, onAgain, headRef }) {
  const p = person(slot.who)
  const { time, ap } = clock(slot.t)
  const { from, cols } = staffDay(slot)
  const top = (t) => ({ '--at': (t - from) / 60 })
  const how = first ? 'Short first call' : slot.mode === 'room' ? 'In person' : 'Video call'

  /* The booking drops into the calendar when the visitor can see it, which
     on a phone is after scrolling down to it. */
  const mine = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: .9 })
    watch.observe(mine.current)
    return () => watch.disconnect()
  }, [])

  return (
    <div className="dc-done">
      <header className="dc-donehead">
        <h1 ref={headRef} tabIndex={-1}>You are booked.</h1>
        <button type="button" className="dc-ghostbtn" onClick={onAgain}>Start again</button>
      </header>

      <section className="dc-patient" aria-labelledby="dc-patient-h">
        <h2 id="dc-patient-h">What you see</h2>
        <div className="dc-ticket">
          <p className="dc-bigtime" data-k={slot.id}><span>{time}</span><small>{ap}</small></p>
          <p className="dc-bigday">{day.long}</p>
          <p className="dc-ticketline">{p.name}, {how.toLowerCase()}</p>
          <p className="dc-ticketsub">{slot.mode === 'room' && !first ? 'Come to the clinic a few minutes early.' : 'The link comes with your reminder.'}</p>
          <div className="dc-remind">
            <p className="dc-remindhead"><b>Reminder, the day before</b><span>{day.before.name === 'Today' ? 'Today' : `${day.before.wd} ${day.before.date}`}</span></p>
            <p className="dc-msg">The clinic: see you {day.before.name === 'Today' ? 'tomorrow' : `on ${day.weekday}`} at {say(slot.t)} with {p.name}. Reply to change the time.</p>
          </div>
        </div>
      </section>

      <section className="dc-clinic" aria-labelledby="dc-clinic-h">
        <h2 id="dc-clinic-h">What the clinic sees</h2>
        <div className="dc-board">
          <p className="dc-boardtop"><b>Staff calendar</b><span>{day.long}</span></p>
          <div className="dc-cal" style={{ '--hours': HOURS }}>
            <span />
            {cols.map(({ p: c }) => (
              <p className="dc-calhead" key={c.id}><i aria-hidden="true">{initials(c.name)}</i><span>{c.name}</span></p>
            ))}
            <div className="dc-hours" aria-hidden="true">
              {Array.from({ length: HOURS }, (_, i) => <span key={i} style={{ '--at': i }}>{clock(from + i * 60).time.replace(':00', '')} {clock(from + i * 60).ap}</span>)}
            </div>
            {cols.map(({ p: c, open, booked }) => (
              <ul className="dc-calcol" key={c.id} aria-label={c.name}>
                {booked.map((b) => <li className="dc-bk" key={b.t} style={top(b.t)}><b>{b.name}</b><span>{clock(b.t).time}</span></li>)}
                {open.map((s) => <li className="dc-bk dc-openslot" key={s.id} style={top(s.t)}><b>Open</b><span>{clock(s.t).time}</span></li>)}
                {c.id === slot.who && (
                  <li className={`dc-bk dc-mine${seen ? ' dc-seen' : ''}`} ref={mine} style={top(slot.t)}>
                    <b>{name}</b><span>{say(slot.t)}<em>Form signed</em></span>
                  </li>
                )}
              </ul>
            ))}
          </div>
          <dl className="dc-record">
            <div>
              <dt>Consent form</dt>
              <dd className="dc-ok">Signed
                {sign.ink ? <img src={sign.ink} alt={`Signature of ${name}`} /> : <span className="dc-typedsig">{sign.typed}</span>}
              </dd>
            </div>
            <div><dt>Payment</dt><dd>Test, nothing charged</dd></div>
            <div><dt>Reminder</dt><dd>Set for {day.before.name === 'Today' ? 'today' : `${day.before.wd} ${day.before.date}`}</dd></div>
          </dl>
        </div>
      </section>
    </div>
  )
}
