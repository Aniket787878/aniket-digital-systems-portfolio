import { m } from 'motion/react'
import { founder, social } from '../../data.js'
import { reveal } from '../../motion/variants.js'

/* His own story, a CV and LinkedIn. Each comes from data.js
   (`founder.story`, the optional `founder.cv` file path, the LinkedIn
   entry in `social`) and renders only when set. With all three empty the
   band does not exist: no placeholder on a public page. */
export default function Story() {
  const story = founder.story?.trim()
  const cv = founder.cv
  const linkedIn = social.find((s) => s.label === 'LinkedIn')?.href
  if (!story && !cv && !linkedIn) return null

  return (
    <section className="night about-band about-story-band" aria-label="Background">
      <m.div className="container about-story" {...reveal}>
        {story && story.split(/\n\s*\n/).map((para) => <p key={para}>{para}</p>)}
        {(cv || linkedIn) && (
          <div className="about-story-links">
            {cv && (
              <a className="btn-light" href={cv} download>
                Download my CV
              </a>
            )}
            {linkedIn && (
              <a className="about-link" href={linkedIn} target="_blank" rel="noopener noreferrer">
                LinkedIn <span aria-hidden="true">&rarr;</span>
              </a>
            )}
          </div>
        )}
      </m.div>
    </section>
  )
}
