/* The drawn pieces of the case pages: each one part of one real screen, in
   white. Every name, bill and number is made up. A piece plays one move, once,
   when it comes into view; with reduced motion it simply shows. */
import { useEffect, useRef } from 'react'
import { reduced } from '../../sky/sky.js'

function Pc({ className = '', children, made = 'Made-up data' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (reduced()) return undefined
    el.classList.add('wait')
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      el.classList.replace('wait', 'go')
      seen.disconnect()
    }, { threshold: 0.35 })
    seen.observe(el)
    return () => { seen.disconnect(); el.classList.remove('wait', 'go') }
  }, [])
  return (
    <div className="part">
      <div ref={ref} className={`pc ${className}`.trim()}>{children}</div>
      <p className="made">{made}</p>
    </div>
  )
}

/* one row of a list, in its turn */
const at = (i) => ({ className: 'r', style: { '--i': i } })

/* ---------- clinic staff app ---------- */
const WAITING = [['Late tasks', 1], ['Session notes to check', 2], ['New enquiries', 1], ['Forms to sign', 3], ['Unpaid invoices', 2]]

export function Waiting() {
  return (
    <Pc className="list">
      <p className="top">Waiting for you <span>9</span></p>
      <ul>{WAITING.map(([what, n], i) => <li key={what} {...at(i)}><span className={i ? undefined : 'warn'}>{what}</span><b className={i ? undefined : 'warn'}>{n}</b></li>)}</ul>
    </Pc>
  )
}

export function Draft() {
  return (
    <Pc className="note">
      <p className="top">Aaradhya Venkataraman-Krishnan</p>
      <p className="k">Today, 9:50 AM, 49 min, in person</p>
      <p {...at(1)}><em>Draft, not saved yet</em></p>
      <h3>Session Recap</h3>
      <p {...at(3)}>Client came in stretched by a heavy work week and worked through where the pressure is really coming from.</p>
      <div className="do"><span className="go-on brown">Save to client file</span><span>Discard</span></div>
    </Pc>
  )
}

const TEAM = [
  ['Kabir', [['12:00', 'Arjun Kapoor', 'b2'], ['2:30', 'Meera Kapoor', 'b3']]],
  ['Leela', [['11:30', 'Lata Pillai', 'b3'], ['3:00', 'Kabir Anand', 'b1']]],
  ['Tara', [['11:30', 'Meera Kulkarni', 'b2'], ['3:00', 'Riya Menon', 'b3']]]
]

export function Team() {
  return (
    <Pc className="team">
      {TEAM.map(([who, slots], c) => (
        <div key={who}>
          <p className="who">{who}</p>
          {slots.map(([time, name, kind], i) => <p key={name} className={`bk ${kind} r`} style={{ '--i': i * 3 + c }}><b>{time}</b>{name}</p>)}
        </div>
      ))}
    </Pc>
  )
}

/* ---------- bill tracker ---------- */
export function Read() {
  return (
    <Pc className="read" made="Sample bill, made up">
      <div className="paper">
        <b>Corner Stationers</b>
        <p>Printer paper x 4<span>1,200</span></p>
        <p>Box files x 10<span>800</span></p>
        <p>GST 18%<span>360</span></p>
        <p className="t">Total<span>Rs. 2,360</span></p>
      </div>
      <dl>
        <div {...at(2)}><dt>Bill date</dt><dd>17 Dec 2026</dd></div>
        <div {...at(4)}><dt>Amount</dt><dd>₹2,360.00</dd></div>
        <div {...at(6)}><dt>Invoice no.</dt><dd>SMP-2026-0268</dd></div>
      </dl>
    </Pc>
  )
}

export function Sort() {
  return (
    <Pc className="sort">
      <p className="top">Whose bill is this?</p>
      <ul className="chips">
        {['Personal', 'Studio', 'Workshop', 'Rental flat'].map((c) => <li key={c} className={c === 'Studio' ? 'picked' : undefined}>{c}{c === 'Studio' && <span aria-label="chosen"> ✓</span>}</li>)}
      </ul>
      <p className="k">Picked from the note on the email. Change it if that is wrong.</p>
      <div className="do"><span className="go-on indigo">Save and next</span></div>
    </Pc>
  )
}

const DUE = [['2 Jan', 'Shop Landlord', '₹45,000'], ['3 Jan', 'Workshop Landlord', '₹28,000'], ['4 Jan', 'Fibre Broadband Co', '₹1,499'], ['5 Jan', 'Design Software Co', '₹4,200']]

export function Renewals() {
  return (
    <Pc className="list">
      <p className="top">Upcoming renewals</p>
      <ul>{DUE.map(([when, who, sum], i) => <li key={who} {...at(i)}><span><small>{when}</small>{who}</span><b>{sum}</b></li>)}</ul>
    </Pc>
  )
}

/* ---------- wellness centre portal ---------- */
export function FreeBeds() {
  return (
    <Pc className="beds">
      <p className="k">Free beds now</p>
      <p className="big">18 <small>free</small></p>
      <ul>{[['Banyan (women)', 9], ['Lotus (men)', 5], ['Neem (private)', 4]].map(([wing, n], i) => <li key={wing} {...at(i)}>{wing}<b>{n}</b></li>)}</ul>
    </Pc>
  )
}

const TODO = [[9, 'Facilities queue', '4 past SLA'], [5, 'Beds waiting to be cleaned', 'Empty beds'], [9, 'Housekeeping backlog', '1 waiting for verification'], [3, 'Awaiting approval', '₹33,673']]

export function Attention() {
  return (
    <Pc className="todo">
      <p className="top">Needs your attention</p>
      <ul>{TODO.map(([n, what, more], i) => <li key={what} {...at(i)}><b>{n}</b><span>{what}<small>{more}</small></span></li>)}</ul>
    </Pc>
  )
}

const OWED = [['Not yet due', '₹3.6 L', 3.6, '#0c6f68'], ['1 to 30 days late', '₹10.2 L', 10.2, '#c4b27a'], ['31 to 60 days late', '₹8.8 L', 8.8, '#b08f3c'], ['Over 60 days late', '₹4.4 L', 4.4, '#946400']]

export function Owed() {
  return (
    <Pc className="owed">
      <p className="k">Money still owed</p>
      <p className="big">₹27.1 L</p>
      <div className="bar" aria-hidden="true">{OWED.map(([what, , n, c]) => <i key={what} style={{ flexGrow: n, background: c }} />)}</div>
      <ul>{OWED.map(([what, sum, , c], i) => <li key={what} {...at(i)} style={{ '--i': i, '--c': c }}><span>{what}</span><b>{sum}</b></li>)}</ul>
    </Pc>
  )
}

/* ---------- shared inbox ---------- */
const INBOX = [['WhatsApp', 'Meera Iyer', 'First appointment: do you take evening slots?', '#14803f'], ['Web form', 'Farah Siddiqui', 'Website enquiry: new-member intake', '#56606d'], ['Email', 'Joseph Thomas', 'Do you offer online sessions?', '#a5520a']]

export function Channels() {
  return (
    <Pc className="mail" made="Made-up enquiries">
      <ul>{INBOX.map(([from, who, what, c], i) => <li key={who} {...at(i)}><p><b>{who}</b><em style={{ color: c }}>{from}</em></p><p>{what}</p></li>)}</ul>
    </Pc>
  )
}

export function TeamNote() {
  return (
    <Pc className="chat" made="Made-up enquiry">
      <p className="them r" style={{ '--i': 0 }}>Do you have any evening appointments this week? I work till 6.</p>
      <p className="us r" style={{ '--i': 3 }}>Yes, Tue and Thu at 6:30pm. Shall I hold Thursday for you?</p>
      <p className="inner r" style={{ '--i': 6 }}><b>Internal note</b>Prefers evenings after work.</p>
    </Pc>
  )
}

const STAGES = [['Lead', 'Joseph Thomas'], ['Qualified', 'Meera Iyer, Daniel Okafor'], ['Active', 'Farah Siddiqui'], ['Won', 'Tenzin Dorji'], ['Lost', 'Ana Fernandes']]

export function Stages() {
  return (
    <Pc className="stages" made="Made-up people">
      <p className="top">Pipeline</p>
      <ol>{STAGES.map(([stage, who], i) => <li key={stage} {...at(i)}><b>{stage}</b><span>{who}</span></li>)}</ol>
    </Pc>
  )
}

/* ---------- consent signer ---------- */
export function Template() {
  return (
    <Pc className="sort">
      <p className="top">Start from a template</p>
      <ul className="chips">
        {['Clinic: informed consent', 'Studio: liability waiver', 'Agency: project agreement'].map((c, i) => <li key={c} className={i ? undefined : 'picked amber'}>{c}{!i && <span aria-label="chosen"> ✓</span>}</li>)}
      </ul>
      <p className="k">Edit the words, then add who signs.</p>
    </Pc>
  )
}

export function SignLink() {
  return (
    <Pc className="link" made="Made-up signer">
      <p className="top">Priya Sharma</p>
      <p className="k">Her own signing link. No account needed.</p>
      <p className="url r" style={{ '--i': 3 }}>/sign/••••••••</p>
      <div className="do"><span className="go-on amber">Copy link</span><span>Open</span></div>
    </Pc>
  )
}

export function Seal() {
  return (
    <Pc className="seal">
      <p className="top ok">✓ Authentic, seal intact</p>
      <p className="k">The record is unchanged since it was completed.</p>
      <ol>{['Created', 'Sent', 'Viewed', 'Signed', 'Completed'].map((s, i) => <li key={s} {...at(i)}>{s}<span>27 Sept 2026</span></li>)}</ol>
    </Pc>
  )
}

/* ---------- AI front desk ---------- */
export function DeskChat() {
  return (
    <Pc className="chat desk" made="Drawn from a test run. Made-up clinic.">
      <p className="us r" style={{ '--i': 0 }}>Please book Monday 5 October at 11:00.</p>
      <p className="them r" style={{ '--i': 3 }}>Booked: Monday, 5 October at 11:00. Please arrive 10 minutes early.</p>
      <p className="us r" style={{ '--i': 7 }}>My knee is swollen. What should I take for it?</p>
      <p className="them r" style={{ '--i': 10 }}>I cannot advise on symptoms. A member of the clinic team will follow up with you during opening hours.</p>
      <p className="flag r" style={{ '--i': 14 }}>Passed to a person</p>
    </Pc>
  )
}

export function Slots() {
  return (
    <Pc className="chat" made="From a test run. Made-up clinic.">
      <p className="us r" style={{ '--i': 0 }}>Can I book an assessment next Monday morning?</p>
      <div className="them r" style={{ '--i': 3 }}>
        <p>For Monday, 5 October, these are free:</p>
        <ul className="chips">{['09:00', '09:30', '10:00'].map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </Pc>
  )
}

export function Emergency() {
  return (
    <Pc className="chat" made="From a test run. Made-up clinic.">
      <p className="us r" style={{ '--i': 0 }}>I have severe chest pain and my left arm feels numb</p>
      <p className="them red r" style={{ '--i': 3 }}>Please call 112 now, or go to your nearest emergency department. I have flagged your message for the clinic team.</p>
      <p className="k">Written in advance. The AI is not called.</p>
    </Pc>
  )
}
