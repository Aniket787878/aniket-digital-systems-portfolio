import { Suspense } from 'react'
import { Link, useParams } from 'react-router-dom'
import { demos } from './registry.js'
import { useDocumentTitle } from '../useDocumentTitle.js'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import './demo-bar.css'

/* A demo website, full width, without the portfolio's nav, footer and sky.
   Only the bar on top belongs to the portfolio: it says the business and the
   data are made up, and how to get back. */
export default function DemoPage() {
  const { slug } = useParams()
  const demo = demos.find((d) => d.slug === slug)
  useDocumentTitle(demo ? `${demo.title} · demo by Aniket` : 'Page not found · Aniket')
  if (!demo) return <NotFoundPage />
  const { Page } = demo
  return (
    <>
      <aside className="demo-bar" aria-label="About this demo">
        <Link to="/websites" className="demo-bar-back"><span aria-hidden="true">&larr;</span> Aniket</Link>
        <p><b>Demo.</b> <span className="demo-bar-long">{demo.sample}, made-up data.</span><span className="demo-bar-short">Made-up data.</span></p>
        <Link to="/start" className="demo-bar-cta">Get one like this</Link>
      </aside>
      <Suspense fallback={<div style={{ minHeight: '100vh' }} aria-hidden="true" />}>
        <Page />
      </Suspense>
    </>
  )
}
