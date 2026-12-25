import { useRef } from 'react'
import '../../service/showcase/stage.css'
import './home.css'
import './StageHero.css'
import { site, lowestFrom } from '../../../data.js'
import { useCurrency, inCurrency } from '../../../currency.js'
import { StartCta, TalkCta } from '../../../components/FunnelCta.jsx'
import WorkStage from './WorkStage.jsx'
import Ribbon from './ribbon/Ribbon.jsx'

/* The one line under the headline. */
const LINE = 'Websites, software and AI for service businesses.'

/* Hyphens become non-breaking in the display type. */
const [LINE_1, LINE_2] = site.headline.map((line) => line.replace(/-/g, '\u2011'))
/* One word of the headline (site.headlineAccent) is set in the serif. */
const accent = (line) => {
  const at = line.indexOf(site.headlineAccent)
  if (!site.headlineAccent || at < 0) return line
  const end = at + site.headlineAccent.length
  return (
    <>
      {line.slice(0, at)}
      <span className="stage-serif">{line.slice(at, end)}</span>
      {line.slice(end)}
    </>
  )
}

/* ---------------------------------------------------------------
   The first screen: the claim on the left, the work itself on the
   right. Phones stack them, with the stage right under the buttons.
   The stream of light runs under the copy and behind the stage;
   everything marked data-clear is kept clear of it (ribbon/).
   --------------------------------------------------------------- */
export default function StageHero() {
  const ref = useRef(null)
  const currency = useCurrency()

  return (
    <section ref={ref} className="stage wf-hero" aria-labelledby="wf-hero-title">
      <Ribbon section={ref} variant="hero" />

      <div className="container wf-hero-grid">
        <div className="wf-hero-copy">
          <h1 className="stage-title wf-hero-title" id="wf-hero-title" data-clear="text">
            <span className="wf-hero-line">{accent(LINE_1)}</span>{' '}
            <span className="wf-hero-line">{accent(LINE_2)}</span>
          </h1>
          <p className="wf-hero-lede" data-clear="text">
            {LINE}
          </p>
          {/* One primary per view: "Get started". The call (booking link,
              else WhatsApp, else the contact page) sits second. */}
          <div className="wf-hero-actions">
            <span data-clear="box">
              <StartCta placement="home-hero" magnet />
            </span>
            <span data-clear="box">
              <TalkCta placement="home-hero" />
            </span>
          </div>
          <p className="wf-hero-price" data-clear="text">
            From {inCurrency(lowestFrom, currency)}. Free 15-minute call first.
          </p>
        </div>

        <WorkStage />
      </div>
    </section>
  )
}
