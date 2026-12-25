import { m } from 'motion/react'
import { founder, site } from '../../data.js'
import { reveal } from '../../motion/variants.js'

/* Three steps, first message to handover. No new promises: each line is
   one the site already makes (`founder.steps` and `site.guarantee`). */
const said = Object.fromEntries(founder.steps.map((step) => [step.key, step.text]))
const STEPS = [
  { title: 'Tell me', text: said.enquiry },
  { title: 'Agree the price and date', text: site.guarantee },
  { title: 'Built and handed over', text: said.handover }
]

export default function Steps() {
  return (
    <section className="night about-band" aria-labelledby="about-steps-title">
      <m.div className="container" {...reveal}>
        <h2 className="h2 about-h2" id="about-steps-title">
          First message to <span className="about-serif">handover.</span>
        </h2>
        <ol className="about-steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="about-step-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </m.div>
    </section>
  )
}
