import { Link, Navigate, useParams } from 'react-router-dom'
import { Close } from '../../components/Cta.jsx'
import { useSky } from '../../sky/useSky.js'
import { useDocumentTitle } from '../../useDocumentTitle.js'
import { work } from '../../work.js'
import { cases } from './cases.js'
import Frame from './Frame.jsx'
import './work.css'

const LABELS = ['Who uses it', 'What it replaced', 'What a person still decides']
/* the pages in the order the work is listed */
const ORDER = work.filter((w) => cases[w.id]).map((w) => w.id)

function Case({ id }) {
  const item = work.find((w) => w.id === id)
  const page = cases[id]
  const next = work.find((w) => w.id === ORDER[(ORDER.indexOf(id) + 1) % ORDER.length])
  const Drawn = page.drawn
  useDocumentTitle(`${item.title} · Aniket`)
  useSky(...page.hours, page.sun)

  return (
    <article className={`case${page.dusk ? ' dusk' : ''}`}>
      <header className="wrap head">
        <Link to="/projects" className="back">All work</Link>
        <h1 className="h-xl">{item.title}</h1>
        <p className="lede">{item.line}</p>
        <p className="tag">{item.status}</p>
      </header>

      <div className="wrap screen">
        {Drawn
          ? <Drawn />
          : <Frame src={page.screen} small={page.small} alt={page.alt} eager />}
      </div>

      <div className="wrap moments">
        {page.moments.map(([heading, Part]) => (
          <section className="moment" key={heading}>
            <h2 className="h-sc">{heading}</h2>
            <Part />
          </section>
        ))}
      </div>

      <div className="wrap">
        <dl className="facts">
          {LABELS.map((label, i) => <div key={label}><dt>{label}</dt><dd>{page.facts[i]}</dd></div>)}
        </dl>

        <details className="dev">
          <summary>For developers</summary>
          <ul className="stack">{page.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          {page.credit && (
            <ul className="credit">
              {page.credit.map((c) => <li key={c.href}>Built on <a href={c.href} target="_blank" rel="noreferrer">{c.label}</a>, {c.licence}.</li>)}
            </ul>
          )}
        </details>

        <Link to={next.to} className="onward">
          <Frame src={next.tile || [next.media.src, next.media.w, next.media.h]} ar={1.6} alt="" />
          <span><small>Next</small><b>{next.title}</b></span>
        </Link>
      </div>

      <Close placement="case" />
    </article>
  )
}

export default function CasePage() {
  const { slug } = useParams()
  if (!Object.hasOwn(cases, slug)) return <Navigate to="/projects" replace />
  /* Keyed, so the next piece starts fresh. */
  return <Case key={slug} id={slug} />
}
