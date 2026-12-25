import { useRef } from 'react'
import { StartCta, TalkCta } from '../../../components/FunnelCta.jsx'
import { useMedia } from './work/shared.js'
import Ribbon from './ribbon/Ribbon.jsx'
import '../../service/showcase/stage.css'
import './Close.css'

/* ---------------------------------------------------------------
   The last band: the ask. On wide screens the stream of light comes
   back and runs into the buttons from the empty side of the page.

   One primary ("Get started": website, software or AI, each with its own
   free plan) and one secondary (the call, see components/FunnelCta.jsx).
   Email lives on the contact page and footer.
   --------------------------------------------------------------- */
export default function Close() {
  const section = useRef(null)
  const wide = useMedia('(min-width: 1024px)')

  return (
    <section id="close" ref={section} className="stage wf-close" aria-labelledby="wf-close-title">
      {wide && <Ribbon section={section} variant="close" />}
      <div className="stage-glow" style={{ '--glow-x': '50%', '--glow-y': '64%' }} aria-hidden="true" />

      <div className="container wf-close-inner">
        <h2 id="wf-close-title" className="stage-title wf-close-title" data-clear="text">
          Let&rsquo;s find your first <span className="stage-serif">leak.</span>
        </h2>
        <p className="stage-lede wf-close-lede" data-clear="text">
          Pick a website, software or AI, and answer a few plain questions. You see straight away what fits,
          what it starts at and the next step. No call needed, no obligation.
        </p>
        <div className="wf-close-actions" data-anchor="actions">
          <span data-clear="box">
            <StartCta placement="home-close" magnet />
          </span>
          <span data-clear="box">
            <TalkCta placement="close-band" />
          </span>
        </div>
      </div>
    </section>
  )
}
