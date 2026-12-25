/* The same case from the other side of the desk. */
import { Thumb } from './Papers.jsx'
import { Signature } from './Finish.jsx'
import { others, caseState, onLabel, since, listFor, papers, needs, whos, labelOf, stateWord } from './data.js'

export default function Firm({ s, reset }) {
  const mine = caseState(s)
  const list = listFor(s.need, s.who)
  const rows = [
    ...others,
    { name: 'Arjun Kapoor', need: s.need ? labelOf(needs, s.need) : 'Not chosen yet', ...mine, days: 0, you: true }
  ]
  return (
    <section className="dp-firm">
      <div className="dp-firm-list">
        <h1 data-head tabIndex={-1}>Who is waiting on whom</h1>
        {['us', 'client'].map((on) => {
          const group = rows.filter((r) => r.on === on).sort((a, b) => b.days - a.days)
          return (
            <section key={on} className={`dp-group ${on}`}>
              <h2>{onLabel[on]} <span>{group.length}</span></h2>
              <ul>
                {group.map((r) => (
                  <li key={r.name} className={r.you ? 'you' : ''} data-case={r.name} data-case-state={`${r.on}: ${r.what}`}>
                    <div>
                      <b>{r.name}</b>
                      <span className="dp-soft">{r.need}{r.you ? ' · you, in this demo' : ''}</span>
                    </div>
                    <p>{onLabel[r.on]}: {r.what}</p>
                    <time>{r.days === 0 ? 'Today' : `Since ${since(r.days)}`}</time>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <aside className="dp-folder" aria-label="Arjun Kapoor’s file">
        <h2>Arjun Kapoor</h2>
        <p className="dp-soft">{list.length ? `${labelOf(needs, s.need)}, ${labelOf(whos, s.who).toLowerCase()}` : 'No list yet. Two questions to answer.'}</p>
        {list.length > 0 && (
          <ul className="dp-grid">
            {list.map((id) => {
              const state = s.st[id] || 'send'
              return (
                <li key={id} className={state} data-paper={id} data-state={state}>
                  <Thumb kind={papers[id].kind} />
                  <span>{papers[id].name}</span>
                  <b>{stateWord[state]}</b>
                </li>
              )
            })}
          </ul>
        )}
        <dl>
          <div>
            <dt>Agreement</dt>
            <dd>{s.signed && s.paid ? <span className="dp-mini"><Signature s={s} /></span> : s.signed ? 'Signed' : 'Not signed'}</dd>
          </div>
          <div><dt>Payment</dt><dd>{s.paid ? 'Test payment, nothing charged' : 'Not paid'}</dd></div>
        </dl>
        {s.paid && <button className="dp-link" onClick={reset}>Start again</button>}
      </aside>
    </section>
  )
}
