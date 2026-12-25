import { work } from '../../work.js'
import { stills, mediaKind, demoScreenLabel } from '../../data.js'

export const workItemFor = (slug) => work.find((w) => w.to === `/projects/${slug}`)

/* The short truth label under a case study's title: the tile's own words
   where the project is a tile, else what its pictures are. */
export function statusOf(slug) {
  const item = workItemFor(slug)
  if (item) return item.status
  if (stills[slug]?.kind === 'demo') return demoScreenLabel.badge
  if (mediaKind(slug) === 'real') return 'Working demo · made-up clinic'
  return 'Client project'
}
