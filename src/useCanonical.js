import { useEffect } from 'react'
import { site } from './data.js'

/* Each page names its own address as the one to list in search. index.html
   ships none: one fixed there would point every page at the home page. */
export function useCanonical(path) {
  useEffect(() => {
    let link = document.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.append(link)
    }
    link.href = site.origin + path
  }, [path])
}
