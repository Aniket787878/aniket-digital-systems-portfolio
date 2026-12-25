import { useEffect, useRef } from 'react'
import { WhatsAppLink } from '../../components/Cta.jsx'
import { site } from '../../data.js'
import { track } from '../../analytics.js'
import { NEEDS, WHENS, labelOf } from './answers.js'
import { setSending } from './sending.js'

const HEADS = {
  sending: 'Sending your answers.',
  sent: 'Got it. Your page arrives within 24 hours.',
  failed: 'Your answers did not reach me.'
}

/* What happened to the send, said honestly. It shows at once and changes
   when the network answers. Hot and warm leads are offered a call. */
export default function Result({ result }) {
  const { status, temp, message, answers } = result
  const head = useRef(null)
  useEffect(() => head.current?.focus({ preventScroll: true }), [])
  /* Told here, so the note on other pages is not needed. */
  useEffect(() => { if (result.status === 'failed' && !result.seen) setSending({ ...result, seen: true }) }, [result])

  const { name, email, company } = answers
  const all = `Name: ${name}\nEmail: ${email}\nBusiness: ${company}\n\n${message}`
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`My one-page plan: ${name}`)}&body=${encodeURIComponent(all)}`
  const short = [
    `Hi Aniket, I am ${name} from ${company}. I just asked for my one-page plan.`,
    `I need: ${labelOf(NEEDS, answers.need)}. When: ${labelOf(WHENS, answers.when)}.`,
    'Can we talk first?'
  ].join(' ')

  return (
    <>
      <div role="status"><h1 className="h-lg" tabIndex={-1} ref={head}>{HEADS[status]}</h1></div>

      {status === 'sending' && <p className="sending" aria-hidden="true"><i /></p>}
      {status === 'sent' && <p className="lede">It comes to <b>{email}</b>.</p>}

      {status === 'failed' ? (
        <div className="next-step">
          <p className="lede" role="alert">Send them yourself. Everything is filled in.</p>
          <div className="act">
            <WhatsAppLink className="btn solid" label="Send on WhatsApp" placement="result-error" message={`Hi Aniket, please send my one-page plan.\n\n${all}`} />
            <a className="btn btn-quiet" href={mailto} onClick={() => track('talk_click', { channel: 'email', placement: 'result-error', path: window.location.pathname })}>Send by email</a>
          </div>
          <p className="tag">{site.email}</p>
        </div>
      ) : temp !== 'cold' && (
        <div className="next-step talk">
          <h2 className="h-sc">Want to talk first?</h2>
          <WhatsAppLink className="btn solid" label="Message me on WhatsApp" placement="result" message={short} />
        </div>
      )}
    </>
  )
}
