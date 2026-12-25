import { Link } from 'react-router-dom'
import { homeWork } from '../../../work.js'
import './home.css'

/* How many of the twelve columns each tile takes: rows of two and three
   in turn (7+5, then 4+4+4), with no tile ever left alone on a row if it
   can be helped. Phones and tablets ignore this (home.css). */
function spans(count) {
  const out = []
  let left = count
  for (let row = 0; left > 0; row++) {
    const want = row % 2 ? 3 : 2
    let size = Math.min(want, left)
    if (left - size === 1) size = size === 2 ? 3 : 2
    if (size === 1) out.push([12, 'one'])
    else if (size === 2) (want === 2 ? [7, 5] : [6, 6]).forEach((s) => out.push([s, 'two']))
    else out.push([4, 'three'], [4, 'three'], [4, 'three'])
    left -= size
  }
  return out
}

const LAYOUT = spans(homeWork.length)

/* A film shows its poster here and a before-and-after shows the result:
   the grid is still, so the page has one moving thing per screen. */
const picture = (media) => (media.kind === 'video' ? media.poster : media.src)

export default function WorkGrid() {
  return (
    <section className="wf-band wf-work" id="work" aria-labelledby="wf-work-title">
      <div className="container">
        <h2 id="wf-work-title" className="stage-title wf-h2">
          Work, not <span className="stage-serif">promises.</span>
        </h2>

        <ul className="wf-grid">
          {homeWork.map((item, i) => (
            <li key={item.id} className={`wf-grid-${LAYOUT[i][1]}`} style={{ '--span': LAYOUT[i][0] }}>
              <Link to={item.to} className="wf-tile">
                <span className="wf-tile-media">
                  <img
                    src={picture(item.media)}
                    alt={item.media.alt}
                    width={item.media.w}
                    height={item.media.h}
                    style={{ objectPosition: item.media.focus }}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="wf-tile-title">{item.title}</span>
                <span className="wf-tile-status">{item.status}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="wf-more">
          <Link to="/projects" className="wf-link">
            See all work<span aria-hidden="true"> &rarr;</span>
          </Link>
        </p>
      </div>
    </section>
  )
}
