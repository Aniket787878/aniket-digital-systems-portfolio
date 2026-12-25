import { useDocumentTitle } from '../../useDocumentTitle.js'
import Web from './Web.jsx'
import Soft from './Soft.jsx'
import Ai from './Ai.jsx'

/* The three areas are three different pages: each has its own hour of the day
   and its own layout. */
const PAGES = {
  websites: [Web, 'Websites · Aniket'],
  software: [Soft, 'Custom software · Aniket'],
  ai: [Ai, 'AI · Aniket']
}

export default function ServicePage({ slug }) {
  const [Page, title] = PAGES[slug]
  useDocumentTitle(title)
  return <Page />
}
