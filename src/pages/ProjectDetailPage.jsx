import { useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { films, stills, projects, services, site, images, whatsappPrefill, labelFor } from '../data.js'
import { work } from '../work.js'
import { walkthroughs } from '../walkthroughs.js'
import { StartCta, TalkCta } from '../components/FunnelCta.jsx'
import SystemDiagram from '../components/SystemDiagram.jsx'
import AnimatedFlow from '../components/AnimatedFlow.jsx'
import Media from '../components/Media.jsx'
import Walkthrough from '../components/Walkthrough.jsx'
import VideoDialog from '../components/VideoDialog.jsx'
import Icon from '../components/icons.jsx'
import Counter from '../motion/Counter.jsx'
import { statusOf, workItemFor } from './projects/status.js'
import { aspectOf } from './projects/layout.js'
import { useDocumentTitle } from '../useDocumentTitle.js'
import './projects/case.css'

/* Every field below is optional in data.js — nothing here may assume it exists. */
const toList = (value) =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()) : []

const toText = (value) => (typeof value === 'string' && value.trim() ? value.trim() : '')

/* Which area a case study is clearly about: the one service whose proof
   list (services[].proof in data.js) names it. A project that backs two
   areas (the clinic platform, the proposal drafter) is about more than
   one, so its closing button goes to /start instead. */
function areaOf(slug) {
  const found = services.filter((area) =>
    area.proof.some((item) => (typeof item === 'string' ? item : item.slug) === slug)
  )
  return found.length === 1 ? found[0].slug : null
}

/* The closing band's middle sentence, per area. */
const CLOSE_ASK = {
  websites: 'The free website plan asks a few plain questions and shows you, on the spot, which package fits and what it starts at.',
  software: 'The free software plan asks a few plain questions and shows you, on the spot, the scope that fits and the first screens it would have.',
  ai: 'The free AI check shows you in a few minutes which of them AI could take on first.',
  start: 'Pick a website, software or AI, answer a few plain questions, and see on the spot what fits and what it starts at.'
}

/* Case studies that are not tiles of their own, shown as further jobs on
   the page of the one they grew from. Their own URLs still open. */
const MORE_JOBS = {
  'appointment-desk': {
    title: 'Same engine, two more jobs',
    slugs: ['knowledge-assistant', 'website-answer-widget']
  }
}

/* Previous and next follow the tiles on /projects. */
const TILE_SLUGS = work.filter((w) => w.to?.startsWith('/projects/')).map((w) => w.to.split('/').pop())

/* The large picture at the top of a case study with no film: a real
   screenshot if data.js has one, else the tile's picture, else the card
   cover, else the first real screen. */
function leadPicture(project, title) {
  const banner = images.projects[project.slug]
  if (banner) return { src: banner, alt: `Screenshot from ${title}`, a: 1.6 }
  const media = workItemFor(project.slug)?.media
  if (media) {
    return {
      src: media.kind === 'video' ? media.poster : media.src,
      alt: media.alt,
      a: aspectOf(media),
      focus: media.focus
    }
  }
  if (project.cover?.src) return { src: project.cover.src, alt: project.cover.alt || title, a: 16 / 9 }
  const still = stills[project.slug]?.cover?.file
  return still ? { src: still, alt: `A screen from ${title}`, a: 1.6 } : null
}

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const position = projects.findIndex((item) => item.slug === slug)
  const project = position === -1 ? null : projects[position]

  useDocumentTitle(project ? `${project.title} · Aniket` : 'Project not found · Aniket')

  // The lightbox the inline film opens into (case-film-sound, 2026-10-09):
  // the inline film stays muted/autoplay/looping, a click opens this with
  // the sound toggle, and closing it sends focus back to the button that
  // opened it, same as any other dialog trigger.
  const [dialogFilm, setDialogFilm] = useState(null)
  const filmTriggerRef = useRef(null)
  const closeFilmDialog = () => {
    setDialogFilm(null)
    filmTriggerRef.current?.focus()
  }

  if (!project) {
    return (
      <section className="container error-page">
        <h1>Project not found</h1>
        <p>The project you are looking for does not exist.</p>
        <Link to="/projects">Back to work</Link>
      </section>
    )
  }

  const title = toText(project.title) || 'Project'
  const tagline = toText(project.tagline)
  const subtitle = toText(project.subtitle)
  const summary = toText(project.summary)
  const highlights = toList(project.highlights)
  const role = toText(project.role)
  const timeline = toText(project.timeline)
  const stack = toList(project.stack)
  const flow = toList(project.flow)
  const film = films[project.slug]
  /* A demo with real screens and no film yet steps through its captures
     instead (data.js `stills`). A film, once rendered, takes precedence. */
  const steps = film ? [] : walkthroughs[project.slug] || []
  /* Who a project is built on, with the licence. Each entry is a link out
     (`href`), a link to another case study (`to`), or plain text. */
  const credit = Array.isArray(project.credit) ? project.credit.filter((c) => c && c.label) : []
  // Muted, so autoplay is allowed — but not for anyone who asked for less motion.
  const autoPlay = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const build = toList(project.system)
  const outcome = toList(project.outcome)
  const outcomeNote = toText(project.outcomeNote)
  /* Falls back to the older long-form description if `problem` is not set. */
  const problem = toText(project.problem) || toText(project.description)
  /* Richer, optional case-study blocks. Each is absent on a project that
     does not set it, so an older entry renders exactly as before. */
  const metrics = Array.isArray(project.metrics)
    ? project.metrics.filter((m) => m && (m.n || m.label))
    : []
  const features = Array.isArray(project.features)
    ? project.features.filter((f) => f && f.title)
    : []
  const stages = Array.isArray(project.stages)
    ? project.stages.filter((s) => s && s.title)
    : []
  const surfaces = Array.isArray(project.surfaces)
    ? project.surfaces.filter((s) => s && s.title)
    : []
  const decisions = Array.isArray(project.decisions)
    ? project.decisions.filter((d) => d && d.title)
    : []
  const screens = Array.isArray(project.screens) ? project.screens.filter((s) => s && s.src) : []
  const availability = toText(site && site.availability)

  const area = areaOf(project.slug)
  const hasMeta = Boolean(subtitle || role || timeline || flow.length || credit.length)
  const hasWords = Boolean(summary || highlights.length)
  const banner = images.projects[project.slug]
  const picture = film ? null : leadPicture(project, title)

  const more = MORE_JOBS[project.slug]
  const jobs = more
    ? more.slugs.map((s) => projects.find((p) => p.slug === s)).filter(Boolean)
    : []

  const at = TILE_SLUGS.indexOf(project.slug)
  const bySlug = (s) => projects.find((p) => p.slug === s)
  const prev = at > 0 ? bySlug(TILE_SLUGS[at - 1]) : null
  const next = at !== -1 ? bySlug(TILE_SLUGS[at + 1]) : null

  return (
    <article className="container page page-wide cs" key={project.slug}>
      <Link to="/projects" className="back-link">
        &larr; All work
      </Link>

      <header className="cs-head">
        <h1 className="page-title">{title}</h1>
        <p className="cs-status">{statusOf(project.slug)}</p>
        {tagline && <p className="page-lede">{tagline}</p>}
      </header>

      {/* The large picture. A film says which kind it is in its caption:
          the working demos are real captures of the running app; the client
          platforms are a labelled schematic, never read as footage. */}
      {film ? (
        <figure className="cs-lead" style={{ '--a': 16 / 9 }}>
          <FilmVideo
            src={film.src}
            poster={film.poster}
            autoPlay={autoPlay}
            label={`${film.kind === 'real' ? 'Walkthrough' : 'Illustrated film'} of ${title}`}
            title={title}
            triggerRef={filmTriggerRef}
            onOpen={() =>
              setDialogFilm({ title, src: film.src, poster: film.poster, sound: film.sound })
            }
          />
          <figcaption className="case-caption">
            {film.note
              ? film.note
              : film.kind === 'real'
              ? 'A walkthrough of the working app. Every screen is real; only the framing, zoom and captions are added.'
              : 'A drawing of the real flow. The real screens hold private client records, so they are drawn rather than shown.'}
          </figcaption>
        </figure>
      ) : (
        picture && (
          <figure className="cs-lead" style={{ '--a': picture.a }}>
            <img
              className="cs-lead-img"
              src={picture.src}
              alt={picture.alt}
              style={picture.focus ? { objectPosition: picture.focus } : undefined}
            />
          </figure>
        )
      )}

      {(hasWords || hasMeta || metrics.length > 0) && (
        <section className="cs-section" aria-labelledby="cs-glance-title">
          <h2 className="cs-h" id="cs-glance-title">At a glance</h2>

          {(hasWords || hasMeta) && (
            <div className="cs-glance">
              {hasWords && (
                <div>
                  {summary && <p className="case-body">{summary}</p>}
                  {highlights.length > 0 && (
                    <ul className="case-outcome cs-highlights">
                      {highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {hasMeta && (
                <dl className="cs-meta">
                  {subtitle && <MetaRow label="What it is">{subtitle}</MetaRow>}
                  {role && <MetaRow label="Role">{role}</MetaRow>}
                  {timeline && <MetaRow label="Timeline">{timeline}</MetaRow>}
                  {credit.length > 0 && (
                    <MetaRow label="Built on">
                      {credit.map((c, i) => (
                        <span key={c.label}>
                          {i > 0 && ', plus '}
                          {c.href ? (
                            <a href={c.href} target="_blank" rel="noopener noreferrer">
                              {c.label}
                            </a>
                          ) : c.to ? (
                            <Link to={c.to}>{c.label}</Link>
                          ) : (
                            c.label
                          )}
                          {c.licence && ` (${c.licence})`}
                        </span>
                      ))}
                    </MetaRow>
                  )}
                  {flow.length > 0 && (
                    <MetaRow label="Flow">
                      <span className="case-meta-flow">
                        {flow.map((stage, i) => (
                          <span key={stage} className="case-flow-stage">
                            {stage}
                            {i < flow.length - 1 && (
                              <span className="case-flow-arrow" aria-hidden="true">
                                &rarr;
                              </span>
                            )}
                          </span>
                        ))}
                      </span>
                    </MetaRow>
                  )}
                </dl>
              )}
            </div>
          )}

          {/* Every number here is real, a row count or a count of things
              built, and always renders with its note. */}
          {metrics.length > 0 && (
            <>
              <dl className="cs-metrics">
                {metrics.map((m, i) => (
                  <div className="cs-metric" key={i}>
                    <dt className="cs-metric-n">
                      <Counter value={m.n} />
                    </dt>
                    <dd className="cs-metric-label">{m.label}</dd>
                  </div>
                ))}
              </dl>
              {outcomeNote && <p className="cs-note">{outcomeNote}</p>}
            </>
          )}
        </section>
      )}

      {screens.length > 0 && (
        <section className="cs-section" aria-labelledby="cs-screens-title">
          <h2 className="cs-h" id="cs-screens-title">More screens</h2>
          <ul className="cs-screens">
            {screens.map((s) => (
              <li key={s.src}>
                <figure>
                  <img src={s.src} alt={s.alt} width="2880" height="1800" loading="lazy" />
                  <figcaption className="case-caption">{s.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {steps.length > 0 ? (
        <section className="cs-section" aria-labelledby="cs-steps-title">
          <h2 className="cs-h" id="cs-steps-title">Step by step</h2>
          <Walkthrough steps={steps} title={title} label={labelFor(project.slug)} />
        </section>
      ) : (
        !film &&
        screens.length === 0 &&
        flow.length >= 2 && (
          <figure className="case-flow-figure cs-section">
            <AnimatedFlow stages={flow} />
            <figcaption className="case-caption">
              The steps in motion: an illustration, not a recording of the
              working app.
            </figcaption>
          </figure>
        )
      )}

      {jobs.length > 0 && (
        <section className="cs-section" aria-labelledby="cs-jobs-title">
          <h2 className="cs-h" id="cs-jobs-title">{more.title}</h2>
          <ul className="cs-jobs">
            {jobs.map((job) => (
              <li key={job.slug}>
                <Link to={`/projects/${job.slug}`} className="cs-job">
                  {job.cover?.src && <img src={job.cover.src} alt="" loading="lazy" />}
                  <span className="cs-job-text">
                    <span className="cs-job-title">{job.title}</span>
                    {job.tagline && <span className="cs-job-line">{job.tagline}</span>}
                    <span className="cs-job-status">{statusOf(job.slug)}</span>
                  </span>
                  <span className="cs-job-arrow" aria-hidden="true">
                    <Icon name="arrow" size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* The system, drawn. Captioned as a schematic on purpose: it is a
          diagram of the architecture, not a picture of the running
          software. Only when the project names a diagram. */}
      {project.diagram && (
        <figure className="case-banner-figure cs-section">
          <SystemDiagram className="case-banner" variant={project.diagram} />
          <figcaption className="case-caption">
            A drawing of how the system fits together. Not a screenshot.
            {/* Below 810px the diagram stops shrinking and scrolls sideways
                at a legible size; this line says so. */}
            <span className="case-scroll-hint" aria-hidden="true">
              Scroll sideways to see the whole drawing &rarr;
            </span>
          </figcaption>
        </figure>
      )}

      {problem && (
        <section className="cs-section cs-read">
          <h2 className="cs-h">The problem</h2>
          <p className="case-body">{problem}</p>
        </section>
      )}

      {outcome.length > 0 && (
        <section className="cs-section cs-read">
          <h2 className="cs-h">Outcome</h2>
          <ul className="case-outcome">
            {outcome.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
          {/* Already said under the numbers, when there are numbers. */}
          {outcomeNote && metrics.length === 0 && <p className="cs-note">{outcomeNote}</p>}
        </section>
      )}

      {/* The long lists, each folded under its own heading. */}
      {(build.length || features.length || stages.length || surfaces.length || decisions.length || stack.length) > 0 && (
        <div className="cs-section cs-folds">
          {build.length > 0 && (
            <Fold title="What I built">
              <ol className="case-steps">
                {build.map((item, i) => (
                  <li key={i}>
                    <span className="case-step-index" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="case-step-text">{item}</span>
                  </li>
                ))}
              </ol>
            </Fold>
          )}

          {features.length > 0 && (
            <Fold title="What it does">
              <div className="case-features">
                {features.map((f, i) => (
                  <div className="case-feature" key={i}>
                    <h3 className="case-feature-title">{f.title}</h3>
                    {f.text && <p className="case-feature-text">{f.text}</p>}
                    {Array.isArray(f.items) && f.items.length > 0 && (
                      <ul className="case-feature-list">
                        {f.items.map((it, j) => (
                          <li key={j}>{it}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </Fold>
          )}

          {stages.length > 0 && (
            <Fold title="The journey, end to end">
              <ol className="case-journey">
                {stages.map((s, i) => (
                  <li className={`case-stage${s.safety ? ' case-stage-safety' : ''}`} key={i}>
                    <span className="case-stage-n" aria-hidden="true">
                      {s.safety ? '✳' : String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="case-stage-title">{s.title}</h3>
                      {s.text && <p className="case-stage-text">{s.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </Fold>
          )}

          {surfaces.length > 0 && (
            <Fold title="One system, a view for everyone">
              <div className="case-features">
                {surfaces.map((s, i) => (
                  <div className="case-feature" key={i}>
                    {s.role && <span className="case-feature-role">{s.role}</span>}
                    <h3 className="case-feature-title">{s.title}</h3>
                    {s.text && <p className="case-feature-text">{s.text}</p>}
                  </div>
                ))}
              </div>
            </Fold>
          )}

          {decisions.length > 0 && (
            <Fold title="Why it works this way">
              <dl className="case-decisions">
                {decisions.map((d, i) => (
                  <div className="case-decision" key={i}>
                    <dt className="case-decision-title">{d.title}</dt>
                    {d.text && <dd className="case-decision-text">{d.text}</dd>}
                  </div>
                ))}
              </dl>
            </Fold>
          )}

          {/* The tools, for developers only: the programming names stay
              in a closed panel (Aniket, 2026-09-28). */}
          {stack.length > 0 && (
            <Fold title="Technical details, for developers">
              <ul className="cs-chips">
                {stack.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </Fold>
          )}
        </div>
      )}

      {/* A real screenshot, when data.js has one and the film took the top
          of the page. An empty slot shows nothing at all. */}
      {banner && film && (
        <figure className="case-shot">
          <Media
            className="case-shot-media"
            src={banner}
            label="Screenshot"
            alt={film.note ? `A redrawn screen from ${title}, with made-up data` : `Screenshot from ${title}`}
          />
        </figure>
      )}

      <CaseCtaBlock title={title} area={area} availability={availability} placement="case-study" />

      {(prev || next) && (
        <nav className="case-nav" aria-label="More work">
          {prev && (
            <Link className="case-nav-link" to={`/projects/${prev.slug}`}>
              <span className="case-nav-label">&larr; Previous</span>
              <span className="case-nav-title">{toText(prev.title) || 'Previous project'}</span>
            </Link>
          )}
          {next && (
            <Link className="case-nav-link case-nav-next" to={`/projects/${next.slug}`}>
              <span className="case-nav-label">Next &rarr;</span>
              <span className="case-nav-title">{toText(next.title) || 'Next project'}</span>
            </Link>
          )}
        </nav>
      )}

      <VideoDialog film={dialogFilm} onClose={closeFilmDialog} />
    </article>
  )
}

function MetaRow({ label, children }) {
  return (
    <div className="cs-meta-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function Fold({ title, children }) {
  return (
    <details className="cs-fold">
      <summary>
        <h2>{title}</h2>
      </summary>
      <div className="cs-fold-body">{children}</div>
    </details>
  )
}

/* The closing rehook, with this project's name as the context, into the
   one primary action. */
function CaseCtaBlock({ title, area, availability, placement }) {
  return (
    <section className="case-cta">
      <h2 className="case-cta-title">Want something like the {title} in your business?</h2>
      <p className="case-cta-body">
        Which part of your week is still on WhatsApp threads and spreadsheets:
        bookings, intake, follow-ups or payments? {CLOSE_ASK[area || 'start']} Then we
        can talk about what it costs and the date it goes live.
      </p>
      {availability && <p className="case-cta-note">{availability}</p>}
      {/* One primary (the matching area's free plan, else "Get
          started"), the call second (components/FunnelCta.jsx). */}
      <div className="case-cta-actions">
        <StartCta service={area} placement={placement} />
        <TalkCta placement="case-study" message={whatsappPrefill.contact} whatsappLabel="Message me on WhatsApp" contactLabel="Start a conversation" />
      </div>
    </section>
  )
}

/* The case film plays muted on arrival (that is what lets it autoplay)
   and keeps looping, same as always (CLAUDE.md, Film sound). Since
   case-film-sound (2026-10-09) the whole frame is one button: clicking
   or tapping it opens the film in VideoDialog, where a film with real
   audio (data.js `films[slug].sound`) gets a sound toggle. Reduced
   motion drops the inline autoplay (the poster shows instead), so the
   button is the only way to watch it either way, and native controls
   live in the dialog, not here. */
function FilmVideo({ src, poster, autoPlay, label, title, onOpen, triggerRef }) {
  return (
    <div className="case-video-wrap">
      <button
        type="button"
        className="case-video-trigger"
        onClick={onOpen}
        ref={triggerRef}
        aria-label={`Play ${title} with sound options`}
      >
        <video
          className="case-video"
          src={src}
          poster={poster}
          autoPlay={autoPlay}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
          tabIndex={-1}
        />
        <span className="case-video-pill" aria-hidden="true">
          <Icon name="play" size={10} />
          Watch with sound
        </span>
      </button>
    </div>
  )
}
