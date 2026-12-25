/* /ai, night, because that is when it answers. A chat, a note a person
   approves, a job that needs no AI, and the line it never crosses. */
import { Link } from 'react-router-dom'
import { Close } from '../../components/Cta.jsx'
import { whatsappPrefill } from '../../data.js'
import { useSky } from '../../sky/useSky.js'
import { Actions, Ask, Others, Play, Swap } from './parts.jsx'
import './ai.css'

const CHAT = [
  ['them', 'Can I see someone tomorrow evening?'],
  ['desk', 'Yes. Leela is free at 6:30 PM.'],
  ['them', 'Book it. Also, should I stop my sleep tablets?'],
  ['desk', 'Booked: tomorrow, 6:30 PM.'],
  ['desk', 'I can’t advise on tablets. A person at the clinic will.']
]
const ALONE = ['Answers fees and hours', 'Books a free slot', 'Follows up', 'Drafts notes and replies']
const WAITS = ['Saving a session note', 'Clinical questions', 'Anything it does not know', 'Where a wrong answer costs you']
const WAVE = [18, 34, 26, 52, 40, 66, 30, 48, 22, 58, 72, 44, 28, 62, 36, 50, 24, 40, 56, 32, 46, 20, 30, 14]
const QUESTIONS = [
  ['Will it make things up?', 'It answers from the information you give it. Where a wrong answer would cost you, a person checks it first.'],
  ['Which AI do you use?', 'Whichever fits the job. Where a simple template does the job, there is no AI at all.'],
  ['Do we have to change our tools?', 'No. It runs on the tools you already pay for, on your own accounts.'],
  ['What does it cost to run each month?', 'The AI model, WhatsApp and hosting are passed through at cost. Your figure is on the quote before you agree.']
]

export default function Ai() {
  useSky(20, 27, window.innerWidth < 821 ? [[1.1, 0.14], [1.1, 0.3]] : [[0.96, 0.16], [0.975, 0.42]])
  return (
    <div className="sv aip">
      <section className="top">
        <div className="wrap">
          <div>
            <h1 className="h-xl"><span>Answers at 11&nbsp;PM.</span> <span>Checked by a person.</span></h1>
            <p className="lede">An AI front desk that answers, books and follows up.</p>
            <Actions slug="ai" />
          </div>
          <Play className="talk">
            <div className="pc chat">
              <div className="head"><p className="when">11:07 PM</p><p className="k">Sample clinic</p></div>
              <ul>{CHAT.map(([who, text], i) => <li key={text} className={who} style={{ '--i': i }}><span className="sr-only">{who === 'them' ? 'Visitor: ' : 'AI: '}</span>{text}</li>)}</ul>
            </div>
            <div className="pc hand"><p className="k">For a person, in the morning</p><b>Question about sleep tablets</b></div>
            <span className="made">AI front desk, working demo. Made-up clinic and chat.</span>
          </Play>
        </div>
      </section>

      <section className="scene">
        <div className="wrap">
          <h2 className="h-lg">Nothing is saved until you approve.</h2>
          <p className="tag">The session note, in the clinic staff app. In daily use.</p>
          <Play className="draft">
            <div className="pc note">
              <div className="rec">
                <p className="k">Recording</p>
                <p className="len">49 min</p>
                <div className="wave" aria-hidden="true">{WAVE.map((h, i) => <i key={i} style={{ height: h, '--i': i }} />)}</div>
                <p className="ended">Ended 3:49 PM</p>
              </div>
              <div className="text">
                <p className="k"><Swap a="Draft, not saved" b="Approved and saved" /></p>
                <h3>Arjun Kapoor</h3>
                <p className="said">Talked through a heavy week at work.</p>
                <p className="said">Sleep was the main worry.</p>
                <p className="said">Agreed two small things to try.</p>
                <span className="ok"><Swap a="Approve and save" b="✓ Approved by Leela" /></span>
              </div>
            </div>
            <span className="made">Made-up data</span>
          </Play>
        </div>
      </section>

      <section className="scene">
        <div className="wrap">
          <h2 className="h-lg">Some jobs need no AI.</h2>
          <p className="tag">The bill tracker reads by rules, not by an AI company.</p>
          <Play className="bill">
            <div className="pc paper">
              <h3>City Hardware</h3><p className="k">18 Dec 2026</p>
              <p>Paint, 4 litres<span>1,400</span></p><p>Brushes x 3<span>240</span></p><p>GST 18%<span>295</span></p>
              <p className="total">Total<span>1,935</span></p>
              <i className="scan" aria-hidden="true" />
            </div>
            <div className="pc fields">
              <p className="k">Added to this month</p>
              <dl>
                <dt>Shop</dt><dd>City Hardware</dd>
                <dt>Date</dt><dd>18 Dec</dd>
                <dt>Total</dt><dd>₹1,935</dd>
                <dt>Filed under</dt><dd>Workshop</dd>
              </dl>
            </div>
          </Play>
          <span className="made">Made-up bill</span>
        </div>
      </section>

      <section className="rules">
        <div className="wrap">
          <h2 className="h-lg">Alone, or with a person.</h2>
          <div className="two">
            <div><h3>On its own</h3><ul>{ALONE.map((t) => <li key={t}>{t}</li>)}</ul></div>
            <div className="waits"><h3>Waits for a person</h3><ul>{WAITS.map((t) => <li key={t}>{t}</li>)}</ul></div>
          </div>
          <p className="never">It never gives medical advice. Emergency words get a fixed safety reply before any AI runs.</p>
          <Link className="wa" to="/projects/appointment-desk">See the AI front desk</Link>
        </div>
      </section>

      <Ask list={QUESTIONS} />
      <Others links={[['/websites', 'Websites that bring the enquiry in'], ['/software', 'Software the team works in']]} />
      <Close placement="ai" message={whatsappPrefill.ai} />
    </div>
  )
}
