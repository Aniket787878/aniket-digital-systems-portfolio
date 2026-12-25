import { Link } from 'react-router-dom'
import { m } from 'motion/react'
import { homeWork, stagePieces } from '../../work.js'
import { reveal } from '../../motion/variants.js'

/* One row from src/work.js: the stage piece of each type first, so a new
   type shows up here by itself, then filled from the home grid. Three
   pieces, or four once there are four types. */
const PIECES = [...new Set([...stagePieces, ...homeWork])].slice(0, Math.min(4, Math.max(3, stagePieces.length)))

export default function Work() {
  return (
    <section className="night about-band" aria-labelledby="about-work-title">
      <m.div className="container" {...reveal}>
        <div className="about-work-head">
          <h2 className="h2 about-h2" id="about-work-title">
            The <span className="about-serif">work.</span>
          </h2>
          <Link to="/projects" className="about-link">
            All work <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        <ul className="about-work" style={{ '--cols': PIECES.length }}>
          {PIECES.map(({ id, title, status, media, to }) => (
            <li key={id}>
              <Link to={to} className="about-piece">
                <span className="about-piece-media">
                  <img
                    src={media.kind === 'video' ? media.poster : media.src}
                    alt={media.alt}
                    width={media.w}
                    height={media.h}
                    style={{ objectPosition: media.focus }}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="about-piece-title">{title}</span>
                <span className="about-piece-status">{status}</span>
              </Link>
            </li>
          ))}
        </ul>
      </m.div>
    </section>
  )
}
