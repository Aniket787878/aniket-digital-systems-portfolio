import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../useDocumentTitle.js'
import { useSky } from '../sky/useSky.js'
import './plain.css'

export default function NotFoundPage() {
  useDocumentTitle('Page not found · Aniket')
  useSky(26.5)
  return (
    <div className="wrap plain">
      <h1 className="h-xl">Nothing here at this hour.</h1>
      <p className="lede">This page does not exist, or it has moved.</p>
      <div className="act"><Link className="btn" to="/">Go to the start</Link><Link className="wa" to="/projects">See the work</Link></div>
    </div>
  )
}
