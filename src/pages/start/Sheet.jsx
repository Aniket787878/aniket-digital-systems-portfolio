import { picked } from './answers.js'

/* The plan page filling in as they answer: the white sheet from the home
   page, holding only what they said. No advice and no result: a person
   writes the plan, so "Fix first" stays blank. */

const stepsOf = (a) => {
  const list = picked(a)
  return list.length || !a.words.trim() ? list : [a.words.trim()]
}

const teamOf = ({ team }) => (team === 'Just me' ? 'just you' : team && `${team.replace('More than', 'more than')} people`)
const capital = (s) => s && s[0].toUpperCase() + s.slice(1)

function whoOf(a) {
  const team = teamOf(a)
  const who = [a.company.trim(), team].filter(Boolean).join(', ')
  return capital(who)
}

/* `done`: the result, where empty lines would look like loading. */
export default function Sheet({ answers, done = false }) {
  const steps = stepsOf(answers)
  const who = whoOf(answers)
  return (
    <aside className="pc sheet" aria-label="Your plan page so far">
      <h2>Your day, on one page</h2>
      <p className={who ? 'k' : 'k wait'}>{who || 'Your team'}</p>
      {steps.length ? (
        <ol className="steps">{steps.map((s, i) => <li key={s} className={i === 0 ? 'bad' : undefined}>{s}</li>)}</ol>
      ) : !done && (
        <ol className="steps ghost" aria-hidden="true"><li><i /></li><li><i /></li><li><i /></li></ol>
      )}
      <dl><dt>Fix first</dt><dd>Aniket fills this in</dd></dl>
    </aside>
  )
}

/* The same page as one thin line, for phones. */
export function Strip({ answers }) {
  const n = stepsOf(answers).length
  return (
    <div className="strip" aria-hidden="true">
      <b>Your page</b>
      <span className="dots">
        {Array.from({ length: n || 3 }, (_, i) => <i key={i} className={n ? (i === 0 ? 'bad' : 'on') : undefined} />)}
      </span>
      {answers.team && <span>{capital(teamOf(answers))}</span>}
    </div>
  )
}
