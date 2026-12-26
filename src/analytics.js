/* ------------------------------------------------------------------
   Custom events for Vercel Web Analytics, without the npm package.

   The tracking script (/_vercel/insights/script.js) and its `va` queue
   are added to index.html by the vercelAnalytics plugin in
   vite.config.js, on production builds only. The queue is what the
   official package calls too: window.va('event', { name, data }).
   Until the script loads, calls wait in window.vaq; in dev, or with
   Analytics switched off in the Vercel dashboard, there is no `va` and
   this does nothing. It never throws: a lost event must not cost a lead.

   Events in use:
     talk_click    { channel, placement, path }  a tap that opens WhatsApp
                   or an email: channel is 'whatsapp' | 'email'
     cta_click     { placement }  a tap on "Get my plan"
     flow_start    { service }    the first answer on /start
     flow_submit   { service }    the answers arrived (not sent on a failure)
   ------------------------------------------------------------------ */
export function track(name, data) {
  try {
    if (typeof window === 'undefined' || typeof window.va !== 'function') return
    window.va('event', data ? { name, data } : { name })
  } catch {
    /* Analytics is never worth an error on the page. */
  }
}
