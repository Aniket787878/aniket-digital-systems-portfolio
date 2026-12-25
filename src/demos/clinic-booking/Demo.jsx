import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { HOW, PEOPLE, SLOTS, TOPICS, WHEN, fitting, initials, matches, nextDays } from './data.js'
import { useCounting, useTimesThatMove } from './motion.js'
import { Matches, Wall } from './Times.jsx'
import { Chosen, Consent, Details } from './Book.jsx'
import Done from './Done.jsx'
import './clinic.css'

const QUESTIONS = {
  topic: { title: 'What is bothering you?', options: TOPICS },
  when: { title: 'When suits you?', options: WHEN },
  how: { title: 'In person or by video?', options: HOW }
}
const START = { step: 'topic', answers: {}, slot: null, sign: null }
const SAMPLE = { name: 'Riya Menon', phone: '00000 00000' }

export default function Demo() {
  const days = useMemo(() => nextDays(), [])
  const [{ step, answers, slot, sign }, setState] = useState(START)
  const [form, setForm] = useState(SAMPLE)
  const [preview, setPreview] = useState(null)
  const [intro, setIntro] = useState(true)
  const root = useRef(null)
  const ghosts = useRef(null)
  const head = useRef(null)
  const moved = useRef(false)

  /* A new step starts at its top (declared before the hook below, so times
     are measured where they will be seen). */
  useLayoutEffect(() => {
    if (moved.current) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step])
  const keep = useTimesThatMove(root, ghosts, step)
  useEffect(() => {
    if (moved.current) head.current?.focus({ preventScroll: true })
  }, [step])

  const go = (next) => {
    keep()
    moved.current = true
    setPreview(null)
    setIntro(false)
    setState((s) => ({ ...s, ...next }))
  }

  const unsure = answers.topic === 'unsure'
  const question = QUESTIONS[step]
  const groups = step === 'matches' ? matches(answers) : null
  const shown = groups ? groups.flatMap((g) => g.times) : fitting(answers)
  const count = shown.length
  const counted = useCounting(count)
  /* The fewer times are left, the larger they are drawn. */
  const size = count > 30 ? 1 : count > 16 ? 2 : 3
  const faded = preview && question ? new Set(fitting({ ...answers, [step]: preview }).map((s) => s.id)) : null
  const counting = question || step === 'matches'
  const label = count === SLOTS.length ? 'free times this week'
    : unsure && groups ? 'soonest call times'
      : count === 1 ? 'time fits' : step === 'matches' ? 'times fit' : 'free times fit'

  const answer = (id) => {
    if (step === 'topic') go({ step: 'when', answers: { topic: id } })
    /* A first call is by video, so "Not sure" is not asked how. */
    else if (step === 'when') go(unsure ? { step: 'matches', answers: { ...answers, when: id, how: 'video' } } : { step: 'how', answers: { ...answers, when: id } })
    else go({ step: 'matches', answers: { ...answers, how: id } })
  }
  const back = () => {
    if (step === 'when') go({ step: 'topic', answers: {} })
    else if (step === 'how') go({ step: 'when', answers: { topic: answers.topic } })
    else if (step === 'matches') go(unsure ? { step: 'when', answers: { topic: answers.topic } } : { step: 'how', answers: { topic: answers.topic, when: answers.when } })
    else if (step === 'details') go({ step: 'matches', slot: null })
    else go({ step: 'details' })
  }
  const again = () => {
    setForm(SAMPLE)
    go(START)
  }

  /* Pointing at an answer shows what it would leave. */
  const show = setPreview
  const unshow = () => setPreview(null)

  const given = [
    TOPICS.find((x) => x.id === answers.topic)?.label,
    WHEN.find((x) => x.id === answers.when)?.label,
    unsure ? null : HOW.find((x) => x.id === answers.how)?.label
  ].filter(Boolean)
  const stepNo = { topic: 1, when: 2, how: 3 }[step]
  const title = question?.title
    ?? { matches: unsure ? 'Start with a short call.' : 'Pick your time.', details: 'Your details.', consent: 'Sign before you come.' }[step]

  const backButton = step !== 'topic' && (
    <button type="button" className="dc-back" onClick={back}><span aria-hidden="true">&larr;</span> Back</button>
  )

  return (
    <div className="dc" ref={root}>
      <div className={`dc-flow${question ? ' dc-asking' : ''}`}>
        <header className="dc-top">
          <p className="dc-name">The clinic</p>
          <nav aria-label="The clinic">
            <a href="#dc-people">People</a>
            <a href="#dc-before">Before you come</a>
          </nav>
        </header>

        <p className="sr-only" aria-live="polite" aria-atomic="true">{counting ? `${count} ${label}` : ''}</p>

        {step === 'done' ? (
          <Done slot={slot} day={days[slot.day]} first={unsure} name={form.name.trim()} sign={sign} onAgain={again} headRef={head} />
        ) : step === 'details' || step === 'consent' ? (
          <div className="dc-booking">
            <div className="dc-bookhead">
              {backButton}
              <h1 ref={head} tabIndex={-1}>{title}</h1>
            </div>
            <Chosen slot={slot} day={days[slot.day]} first={unsure} />
            {step === 'details'
              ? <Details form={form} setForm={setForm} onDone={() => go({ step: 'consent' })} />
              : <Consent name={form.name.trim()} onDone={(s) => go({ step: 'done', sign: s })} />}
          </div>
        ) : (
          <div className="dc-board-q">
            <div className="dc-ask">
              <div className="dc-askhead">
                <div className="dc-trail">
                  {backButton}
                  {question
                    ? <p>{stepNo} of {unsure ? 2 : 3}{given.length > 0 && <span> · {given.join(', ')}</span>}</p>
                    : <p>{given.join(', ')}</p>}
                </div>
                <h1 ref={head} tabIndex={-1}>{title}</h1>
              </div>
              {question && (
                <fieldset className={`dc-options dc-${step}`} key={step}>
                  <legend className="sr-only">{question.title}</legend>
                  {question.options.map((o) => (
                    <button type="button" key={o.id} onClick={() => answer(o.id)}
                      onPointerMove={(e) => e.pointerType === 'mouse' && preview !== o.id && show(o.id)} onPointerLeave={unshow}
                      onFocus={(e) => e.target.matches(':focus-visible') && show(o.id)} onBlur={unshow}>
                      <b>{o.label}</b>{o.hint && <span>{o.hint}</span>}
                    </button>
                  ))}
                </fieldset>
              )}
              {(step === 'topic' || (step === 'matches' && unsure)) && (
                <p className={`dc-urgent${step === 'matches' ? ' dc-under' : ''}`}>
                  {step === 'topic' ? 'Not sure? You get a short first call.' : 'A 15 minute video call, to work out who to see.'} In an emergency, call your local emergency number.
                </p>
              )}
            </div>
            <p className="dc-count" aria-hidden="true"><b>{counted}</b> <span>{label}</span></p>
            {groups
              ? <Matches days={days} groups={groups} topic={answers.topic} onPick={(s) => go({ step: 'details', slot: s })} />
              : <Wall days={days} slots={shown} faded={faded} intro={intro} level={size} />}
          </div>
        )}
      </div>

      <section className="dc-people" id="dc-people" aria-labelledby="dc-people-h">
        <h2 id="dc-people-h">People</h2>
        <ul>
          {PEOPLE.map((p) => (
            <li key={p.id}>
              <span className="dc-face" aria-hidden="true">{initials(p.name)}</span>
              <b>{p.name}</b>
              <span>{p.line}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="dc-before" id="dc-before" aria-labelledby="dc-before-h">
        <h2 id="dc-before-h">Before you come</h2>
        <div>
          <details>
            <summary>What to bring</summary>
            <p>Any reports you already have, and the names of medicines you take.</p>
          </details>
          <details>
            <summary>Changing your time</summary>
            <p>Reply to your reminder message and pick another time.</p>
          </details>
          <details>
            <summary>Seeing us by video</summary>
            <p>A phone or laptop with a camera, and a quiet spot. The link comes with your reminder.</p>
          </details>
        </div>
      </section>

      <p className="dc-footer">In an emergency, call your local emergency number.</p>
      <div className="dc-ghosts" ref={ghosts} aria-hidden="true" />
    </div>
  )
}
