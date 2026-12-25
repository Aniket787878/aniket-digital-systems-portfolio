import { ALSO, clock, initials, modeName, person, say } from './data.js'

/* Every free time this week, a column per day. */
export function Wall({ days, slots, faded, intro, level }) {
  return (
    <div className={`dc-wall${intro ? ' dc-intro' : ''}`} aria-hidden="true" data-level={level}>
      {days.map((d, i) => {
        const list = slots.filter((s) => s.day === i)
        return (
          <div className="dc-col" key={d.date} style={{ '--i': i }}>
            <p className="dc-dayname"><b><span className="dc-long">{d.name}</span><span className="dc-short">{d.wd}</span></b><span>{d.date}</span></p>
            <div className="dc-chips">
              {list.map((s) => (
                <span key={s.id} data-k={s.id} data-chip="" className={`dc-chip${faded && !faded.has(s.id) ? ' dc-faded' : ''}`}>
                  {clock(s.t).time}
                </span>
              ))}
              {!list.length && <span className="dc-none">None</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* The few that fit, large, under the person who has them. */
export function Matches({ days, groups, topic, onPick }) {
  return (
    <div className="dc-matches">
      {groups.map((g, n) => {
        const p = person(g.who)
        const byDay = days.map((d, i) => ({ d, list: g.times.filter((s) => s.day === i) })).filter((x) => x.list.length)
        return (
          <section className="dc-match" key={g.who} aria-labelledby={`dc-m-${g.who}`} style={{ '--i': n }}>
            <div className="dc-who">
              <span className="dc-face" aria-hidden="true">{initials(p.name)}</span>
              <div>
                <h2 id={`dc-m-${g.who}`}>{p.name}</h2>
                <p>{ALSO[`${topic} ${g.who}`] ?? p.line}</p>
              </div>
            </div>
            <div className="dc-week">
              {byDay.map(({ d, list }) => (
                <div className="dc-day" key={d.date} role="group" aria-label={d.long}>
                  <p className="dc-dayname" aria-hidden="true"><b>{d.name}</b><span>{d.date}</span></p>
                  <div className="dc-slots">
                    {list.map((s) => (
                      <button type="button" key={s.id} data-k={s.id} data-chip="" className="dc-slot" onClick={() => onPick(s)}
                        aria-label={`${say(s.t)}, ${d.long}, ${p.name}, ${modeName(s.mode).toLowerCase()}`}>
                        <span className="dc-time">{clock(s.t).time}<small>{clock(s.t).ap}</small></span>
                        <span className="dc-mode">{modeName(s.mode)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
