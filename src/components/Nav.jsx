import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { PlanButton } from './Cta.jsx'

const LINKS = [
  ['/projects', 'Work'],
  ['/websites', 'Websites'],
  ['/software', 'Software'],
  ['/ai', 'AI'],
  ['/about', 'About']
]

export default function Nav() {
  const { key, pathname } = useLocation()
  /* Open belongs to one page view: any navigation, even to the same page,
     changes `key` and closes the menu. */
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === key
  const toggle = useRef(null)
  const bar = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpenOn(null)
      toggle.current?.focus()
    }
    /* A tap or a drag anywhere outside it closes it too. */
    const onDown = (e) => { if (!bar.current?.contains(e.target)) setOpenOn(null) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const links = LINKS.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)

  return (
    <header className="nav">
      <div className="wrap" ref={bar}>
        <div className="nav-bar">
          <Link to="/" className="nav-name">Aniket</Link>
          <nav className="nav-links" aria-label="Main">{links}</nav>
          <button
            ref={toggle}
            type="button"
            className="nav-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpenOn(open ? null : key)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16'} />
            </svg>
          </button>
          {!pathname.startsWith('/start') && <PlanButton short placement="nav" className="btn-sm" />}
        </div>
        {open && <nav className="nav-panel" aria-label="Main">{links}<NavLink to="/contact">Contact</NavLink></nav>}
      </div>
    </header>
  )
}
