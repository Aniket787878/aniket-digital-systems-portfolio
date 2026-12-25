import StageHero from './home/stage/StageHero.jsx'
import WorkGrid from './home/stage/WorkGrid.jsx'
import Testimonials from './home/Testimonials.jsx'
import ServicesRow from './home/stage/ServicesRow.jsx'
import Founder from './home/stage/Founder.jsx'
import How from './home/stage/How.jsx'
import Questions from './home/stage/Questions.jsx'
import Close from './home/stage/Close.jsx'

/* The page's stylesheet stays a single file, imported once, here.

   Splitting it per-section is tempting and is the one refactor to think
   twice about: several rules in it resolve against index.css by source
   order alone, so whichever sheet loads second wins every specificity
   *tie*. One import from one place keeps that order fixed no matter what
   order the section components above happen to be evaluated in. */
import './HomePage.css'
import { useDocumentTitle } from '../useDocumentTitle.js'
import { seo } from '../data.js'

/* The home page, work first (docs/work/work-first/spec.md): one near-black
   ground, a saffron stream of light in the first and last screens, and
   real work before any selling:
     1. StageHero: the claim, and a stage with one piece per type of work.
     2. WorkGrid: the pieces listed in `HOME` in src/work.js.
     3. ServicesRow: the three areas and where each starts.
     4. Founder: who you deal with.
     5. How: four steps and the guarantee.
     6. Questions: cost, time, ownership, data.
     7. Close: the ask.
   Testimonials renders only once a real quote exists. */
export default function HomePage() {
  useDocumentTitle(seo.title)
  return (
    <div className="home wf-home">
      <StageHero />
      <WorkGrid />
      <Testimonials />
      <ServicesRow />
      <Founder />
      <How />
      <Questions />
      <Close />
    </div>
  )
}
