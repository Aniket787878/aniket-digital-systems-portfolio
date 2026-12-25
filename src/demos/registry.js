import { lazy } from 'react'

/* The three demo websites. Each is a full page at /demos/<slug> for a
   business that does not exist, with its own look and its own chunk. None
   has a brand name: `sample` is what the demo bar calls it. */
export const demos = [
  {
    slug: 'clinic-booking',
    title: 'Clinic website that books the visit',
    sample: 'Sample clinic',
    Page: lazy(() => import('./clinic-booking/Demo.jsx'))
  },
  {
    slug: 'client-portal',
    title: 'Client portal for a visa or accounts firm',
    sample: 'Sample visa firm',
    Page: lazy(() => import('./client-portal/Demo.jsx'))
  },
  {
    slug: 'instant-estimate',
    title: 'Instant estimate for a moving firm',
    sample: 'Sample moving firm',
    Page: lazy(() => import('./instant-estimate/Demo.jsx'))
  }
]
