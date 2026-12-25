import { m } from 'motion/react'
import { StartCta, TalkCta } from '../components/FunnelCta.jsx'
import { founder, whatsappPrefill } from '../data.js'
import { heroContainer, heroItem, fadeIn } from '../motion/variants.js'
import { useDocumentTitle } from '../useDocumentTitle.js'
import Portrait from './about/Portrait.jsx'
import Story from './about/Story.jsx'
import Steps from './about/Steps.jsx'
import Work from './about/Work.jsx'
import Cta from './home/Cta.jsx'
import './AboutPage.css'

/*
  About: the person behind the work (docs/work/work-first/spec.md).
  Composition only, short on purpose:

    1. Portrait hero   who he is, in one paragraph
    2. Story           `founder.story`, a CV and LinkedIn: nothing at all
                       while they are empty (no empty slot in public)
    3. Steps           three of them, first message to handover
    4. Work            one row from src/work.js
    5. Cta             the home page's closing band, reused

  Nothing here is invented: every line comes from data.js or work.js.
*/
export default function AboutPage() {
  useDocumentTitle('About · Aniket')

  return (
    <>
      <section className="night about-hero" aria-labelledby="about-title">
        <div className="container about-hero-grid">
          <m.div className="about-hero-copy" variants={heroContainer} initial="hidden" animate="show">
            <m.h1 className="about-title" id="about-title" variants={heroItem}>
              I&rsquo;m {founder.name}.
              <span className="about-title-line">
                I build the <span className="about-serif">systems</span> service businesses run on.
              </span>
            </m.h1>
            <m.p className="about-lede" variants={heroItem}>
              {founder.intro}
            </m.p>
            <m.div className="about-hero-actions" variants={heroItem}>
              <StartCta placement="about-hero" magnet />
              <TalkCta message={whatsappPrefill.contact} placement="about" />
            </m.div>
            <m.dl className="about-facts" variants={heroItem}>
              {founder.quickFacts.map((fact) => (
                <div key={fact.label} className="about-fact">
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </m.dl>
          </m.div>

          <m.div className="about-hero-portrait" variants={fadeIn} initial="hidden" animate="show">
            <Portrait photo={founder.photo} name={founder.name} role={founder.role} />
          </m.div>
        </div>
      </section>

      <Story />
      <Steps />
      <Work />
      <Cta />
    </>
  )
}
