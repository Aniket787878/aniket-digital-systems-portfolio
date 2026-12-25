import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop.jsx'
import SmoothScroll from './scroll/SmoothScroll.jsx'
import Sky from './sky/Sky.jsx'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import Unsent from './components/Unsent.jsx'
import HomePage from './pages/HomePage.jsx'
import { demos } from './demos/registry.js'
import { useCanonical } from './useCanonical.js'

const ServicePage = lazy(() => import('./pages/service/ServicePage.jsx'))
const WorkPage = lazy(() => import('./pages/work/WorkPage.jsx'))
const CasePage = lazy(() => import('./pages/work/CasePage.jsx'))
const AboutPage = lazy(() => import('./pages/about/AboutPage.jsx'))
const ContactPage = lazy(() => import('./pages/contact/ContactPage.jsx'))
const StartPage = lazy(() => import('./pages/start/StartPage.jsx'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))
const DemoPage = lazy(() => import('./demos/DemoPage.jsx'))

const go = (to) => <Navigate to={to} replace />

export default function App() {
  /* A demo is another business's website: no nav, footer or sky of ours. */
  const path = useLocation().pathname.replace(/\/+$/, '') || '/'
  const demo = demos.some(({ slug }) => path === `/demos/${slug}`)
  useCanonical(path)
  return (
    <>
      <ScrollToTop />
      <SmoothScroll />
      <a href="#main" className="skip-link">Skip to content</a>
      {!demo && <Sky />}
      {!demo && <Nav />}
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div aria-hidden="true" style={{ minHeight: '100vh' }} />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            {/* Keyed, so moving between areas starts each page fresh. */}
            <Route path="/websites" element={<ServicePage key="websites" slug="websites" />} />
            <Route path="/software" element={<ServicePage key="software" slug="software" />} />
            <Route path="/ai" element={<ServicePage key="ai" slug="ai" />} />
            <Route path="/projects" element={<WorkPage />} />
            <Route path="/projects/:slug" element={<CasePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/start" element={<StartPage />} />
            <Route path="/start/result" element={<StartPage />} />
            <Route path="/demos/:slug" element={<DemoPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            {/* Old addresses, still in shared links and search results. */}
            <Route path="/start/*" element={go('/start')} />
            <Route path="/ai-check/*" element={go('/start')} />
            <Route path="/ai/*" element={go('/ai')} />
            <Route path="/concepts/*" element={go('/websites')} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      {!demo && <Footer />}
      <Unsent />
    </>
  )
}
