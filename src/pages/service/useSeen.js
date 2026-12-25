import { useEffect, useRef, useState } from 'react'
import { reduced } from '../../sky/sky.js'

/* Play once when seen: false until the element's top is 30% up the window,
   then true for good. With reduced motion it starts true (end state). */
export function useSeen() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(reduced)
  useEffect(() => {
    if (seen) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setSeen(true)
    }, { rootMargin: '0px 0px -30% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen]
}
