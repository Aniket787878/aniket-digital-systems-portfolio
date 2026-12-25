import { useEffect } from 'react'
import { clearSky, drawStars } from './sky.js'

/* The three fixed layers. Rendered once, in App; useSky.js and the home
   page's useDay.js move them. */
export default function Sky() {
  useEffect(() => {
    drawStars()
    window.addEventListener('resize', drawStars)
    return () => {
      window.removeEventListener('resize', drawStars)
      clearSky()
    }
  }, [])
  return (
    <div aria-hidden="true">
      <div className="sky" />
      <canvas className="stars" />
      <div className="sun" />
    </div>
  )
}
