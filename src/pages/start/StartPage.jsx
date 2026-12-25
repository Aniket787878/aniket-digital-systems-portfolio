import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { plan } from '../../data.js'
import { useDocumentTitle } from '../../useDocumentTitle.js'
import { useSky } from '../../sky/useSky.js'
import { jumpTo } from '../../scroll/smooth.js'
import { WEBHOOK_URL } from '../../leadWebhook.js'
import { landingFields, leadTemp, normalisePhone } from '../../leadExtras.js'
import { track } from '../../analytics.js'
import { EMPTY, MESSY, MONEY, NEEDS, TEAMS, WHENS, inWords, labelOf, serviceFor } from './answers.js'
import Sheet, { Strip } from './Sheet.jsx'
import Result from './Result.jsx'
import { getSending, setSending, useSending } from './sending.js'
import './start.css'

/* Six short questions, one per screen, then /start/result. The result has
   its own address so a page view counts a finished request, but it lives in
   memory only: a refresh there goes back to /start. The send goes to the
   same lead intake as before (same-origin /api/lead, see leadWebhook.js),
   and the screen never waits for it. */

const TITLES = [
  'What do you need most?',
  'What is messy today?',
  'How many people are on the team?',
  'When do you need it?',
  'Is there money set aside for this?',
  'Where do I send it?'
]
const LAST = TITLES.length - 1
/* The sun sits high on the right, clear of the answers. */
const SUN = [[0.92, 0.13], [0.8, 0.4]]
/* The questions answered by one tap, by step. */
const TAPS = { 0: ['need', NEEDS], 2: ['team', TEAMS], 3: ['when', WHENS] }
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/ // the same test the intake runs

/* Unsent answers, so leaving the page and coming back does not lose them.
   In memory only; emptied once they have arrived. */
let draft = null

/* One answer per row. */
function Rows({ options, value, onPick }) {
  return (
    <div className="rows" role="group" aria-labelledby="st-title">
      {options.map(([option, label]) => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onPick(option)}>
          {label}
        </button>
      ))}
    </div>
  )
}

/* A labelled box, with its error said in words under it. */
function Field({ id, label, optional, error, ...input }) {
  return (
    <div className="field">
      <label htmlFor={`st-${id}`}>{label}{optional && <span> (optional)</span>}</label>
      <input
        id={`st-${id}`}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `st-${id}-error` : undefined}
        {...input}
      />
      {error && <p className="error" id={`st-${id}-error`} role="alert">{error}</p>}
    </div>
  )
}

function problems({ name, email, company, phone }) {
  const out = {}
  const digits = phone.replace(/\D/g, '').length
  if (!name.trim()) out.name = 'Add your name.'
  if (!email.trim()) out.email = 'Add your email.'
  else if (!EMAIL_OK.test(email.trim())) out.email = 'That email does not look right.'
  if (!company.trim()) out.company = 'Add your business name or website.'
  if (phone.trim() && (digits < 7 || digits > 15)) out.phone = 'Check the number, or leave it empty.'
  return out
}

export default function StartPage() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const onResult = pathname.replace(/\/$/, '').endsWith('/result')
  useDocumentTitle(`${plan.label} · Aniket`)
  useSky(32, 33, SUN)

  const [{ step, answers }, setState] = useState(() => draft || { step: 0, answers: EMPTY })
  const [errors, setErrors] = useState({})
  const [trap, setTrap] = useState('')
  const result = useSending()
  /* ?for= is which page they came from. It preselects nothing. */
  const [from] = useState(() => {
    const value = new URLSearchParams(search).get('for')
    return ['websites', 'software', 'ai'].includes(value) ? value : ''
  })
  const head = useRef(null)
  const timer = useRef(null)
  const moved = useRef(false)

  useEffect(() => { draft = { step, answers } }, [step, answers])

  /* Focus follows the question (not on arrival), and any pending move from
     a tap is dropped. */
  useEffect(() => {
    if (moved.current) {
      jumpTo(0)
      head.current?.focus({ preventScroll: true })
    }
    return () => clearTimeout(timer.current)
  }, [step])

  if (onResult && !result) return <Navigate to="/start" replace />

  const set = (id, value) => {
    if (answers === EMPTY) {
      track('flow_start', { service: serviceFor(id === 'need' ? value : answers.need) })
    }
    setErrors((e) => ({ ...e, [id]: undefined }))
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } }))
  }

  const go = (to) => {
    clearTimeout(timer.current)
    moved.current = true
    setErrors({})
    setState((s) => ({ ...s, step: to }))
  }

  function tap(id, value) {
    set(id, value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => go(step + 1), 300)
  }

  async function send() {
    const found = problems(answers)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(`st-${first}`)?.focus()
      return
    }
    const phone = normalisePhone(answers.phone)
    const temp = leadTemp({ money: answers.money, when: answers.when, phone })
    const message = inWords(answers, phone, from)
    const service = serviceFor(answers.need)
    /* Already on its way, or the very same answers already arrived. */
    const last = getSending()
    const same = last?.message === message && ['name', 'email', 'company'].every((id) => last.answers[id] === answers[id])
    if (last?.status === 'sending' || (last?.status === 'sent' && same)) {
      navigate('/start/result')
      return
    }

    /* A filled honeypot is a bot: show it the result, send nothing. */
    const sending = { temp, message, answers }
    setSending({ ...sending, status: trap ? 'sent' : 'sending' })
    navigate('/start/result')
    if (trap) return

    const payload = {
      name: answers.name.trim(),
      email: answers.email.trim(),
      company: answers.company.trim(),
      workflow_broken: message,
      service,
      budget_band: 'not_sure',
      source: `start · ${document.referrer || 'direct'}`,
      submitted_at: new Date().toISOString(),
      phone,
      timing: labelOf(WHENS, answers.when),
      package: '',
      lead_temp: temp,
      ...landingFields()
    }

    let status = 'failed'
    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true, // closing the tab does not cancel it
        /* A send that never answers must not say "sending" for ever. */
        signal: AbortSignal.timeout?.(20000)
      })
      if (response.ok) status = 'sent'
    } catch (err) {
      console.warn('[start] The answers were not sent:', err)
    }
    if (status === 'sent') {
      draft = null
      track('flow_submit', { service })
    }
    setSending({ ...sending, status })
  }

  function onSubmit(event) {
    event.preventDefault()
    if (step === LAST) send()
    else if (step === 4 && !answers.money) setErrors({ money: 'Pick one to go on.' })
    else go(step + 1)
  }

  if (onResult) {
    return (
      <div className="start done">
        <div className="wrap cols">
          <div className="ask"><Result result={result} /></div>
          <Sheet answers={result.answers} done />
        </div>
      </div>
    )
  }

  /* What a box to type in needs from this page. */
  const box = (id) => ({ id, value: answers[id], error: errors[id], onChange: (e) => set(id, e.target.value) })

  return (
    <div className="start">
      <div className="wrap cols">
        <div className="ask">
          <div className="line" role="progressbar" aria-label={`Question ${step + 1} of ${TITLES.length}`} aria-valuemin={1} aria-valuemax={TITLES.length} aria-valuenow={step + 1}>
            <i style={{ width: `${((step + 1) / TITLES.length) * 100}%` }} />
          </div>
          <button type="button" className="back" onClick={() => go(step - 1)} disabled={step === 0}>
            <span aria-hidden="true">&larr;</span> Back
          </button>

          <form key={step} className="q" onSubmit={onSubmit} noValidate>
            <h1 className="h-lg" id="st-title" tabIndex={-1} ref={head}>{TITLES[step]}</h1>

            {TAPS[step] && <Rows options={TAPS[step][1]} value={answers[TAPS[step][0]]} onPick={(v) => tap(TAPS[step][0], v)} />}

            {step === 1 && (
              <>
                <p className="hint">Pick any.</p>
                <div className="tiles" role="group" aria-labelledby="st-title">
                  {MESSY.map((label) => {
                    const on = answers.messy.includes(label)
                    return (
                      <label key={label}>
                        <input type="checkbox" checked={on} onChange={() => set('messy', on ? answers.messy.filter((m) => m !== label) : [...answers.messy, label])} />
                        <span>{label}</span>
                      </label>
                    )
                  })}
                </div>
                <div className="field">
                  <label htmlFor="st-words">In your words<span> (optional)</span></label>
                  <textarea id="st-words" rows={2} maxLength={600} value={answers.words} onChange={(e) => set('words', e.target.value)} />
                </div>
              </>
            )}

            {step === 4 && (
              <>
                {/* The money rows have a box under them, so they wait for Next. */}
                <Rows options={MONEY} value={answers.money} onPick={(v) => set('money', v)} />
                {errors.money && <p className="error" role="alert">{errors.money}</p>}
                <Field {...box('amount')} label="Rough amount, if you know it" optional type="text" autoComplete="off" maxLength={60} enterKeyHint="next" />
              </>
            )}

            {step === LAST && (
              <div className="fields">
                <Field {...box('name')} label="Your name" type="text" autoComplete="name" autoCapitalize="words" maxLength={100} required enterKeyHint="next" />
                <Field {...box('email')} label="Email" type="email" inputMode="email" autoComplete="email" maxLength={160} required enterKeyHint="next" />
                <Field {...box('company')} label="Business name or website" type="text" autoComplete="organization" maxLength={160} required enterKeyHint="next" />
                <Field {...box('phone')} label="WhatsApp number" optional type="tel" inputMode="tel" autoComplete="tel" maxLength={30} enterKeyHint="send" />
                {/* Honeypot: off screen and out of the tab order, so only a bot fills it in.
                    Its name means nothing on purpose: a password manager would fill in
                    "company website", and a real request would be dropped. */}
                <div className="trap" aria-hidden="true">
                  <label htmlFor="st-extra">Leave this empty</label>
                  <input id="st-extra" name="extra" type="text" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" value={trap} onChange={(e) => setTrap(e.target.value)} />
                </div>
              </div>
            )}

            {(step === 1 || step === 4) && <button type="submit" className="btn solid go">Next</button>}
            {step === LAST && (
              <>
                <button type="submit" className="btn go">Send me my plan</button>
                <p className="tag foot-note">
                  {plan.promise}{' '}
                  {/* A new tab, so reading it does not lose the answers. */}
                  <Link to="/privacy" target="_blank">Privacy</Link>
                </p>
              </>
            )}
          </form>

          <Strip answers={answers} />
        </div>
        <Sheet answers={answers} />
      </div>
    </div>
  )
}
