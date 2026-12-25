/* ------------------------------------------------------------------
   The structured fields every lead carries on top of the original ones
   (name, email, company, workflow_broken, service, budget_band, source,
   submitted_at). The live n8n intake reads these names, so keep them.

     phone          WhatsApp number, normalised to +<digits> where the
                    country is clear ('' when none was given)
     timing         the "When do you need it?" answer, in words
     package        '' (the site shows no packages)
     lead_temp      hot / warm / cold, by leadTemp below
     utm_source, utm_medium, utm_campaign, landing_page
                    where the visit started, kept for the session
   ------------------------------------------------------------------ */

const LANDING_KEY = 'lead-landing'

const EMPTY_LANDING = { utm_source: '', utm_medium: '', utm_campaign: '', landing_page: '' }

/* Called once in main.jsx, before the first render: the first page of a
   visit is the landing page, and its UTM tags are the ones that count.
   `?src=` (the outreach links, strategy item 7) stands in for
   utm_source when there is none. Later pages in the same tab never
   overwrite it. */
export function captureLanding() {
  try {
    if (sessionStorage.getItem(LANDING_KEY)) return
    const params = new URLSearchParams(window.location.search)
    const pick = (key) => (params.get(key) || '').trim().slice(0, 100)
    const landing = {
      utm_source: pick('utm_source') || pick('src'),
      utm_medium: pick('utm_medium'),
      utm_campaign: pick('utm_campaign'),
      landing_page: (window.location.pathname + window.location.search).slice(0, 300)
    }
    sessionStorage.setItem(LANDING_KEY, JSON.stringify(landing))
  } catch {
    /* Storage blocked: the lead simply goes without these. */
  }
}

export function landingFields() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(LANDING_KEY) || 'null')
    if (saved && typeof saved === 'object') return { ...EMPTY_LANDING, ...saved }
  } catch {
    /* Fall through. */
  }
  return { ...EMPTY_LANDING }
}

/* A typed WhatsApp number as +<country><number>, ready for a wa.me link.
   An Indian mobile typed without the country code (10 digits from 6 to
   9, with or without a leading 0) gets +91. Anything else without a +
   or 00 is kept as the digits typed, because guessing a country would
   send the reply link to a stranger. */
export function normalisePhone(raw) {
  const text = (raw || '').trim()
  if (!text) return ''
  const digits = text.replace(/\D/g, '')
  if (digits.length < 7) return text
  if (text.startsWith('+')) return `+${digits}`
  if (digits.startsWith('00')) return `+${digits.slice(2)}`
  const local = digits.replace(/^0/, '')
  if (/^[6-9]\d{9}$/.test(local)) return `+91${local}`
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`
  return digits
}

/* How ready a lead is, from the /start answers:
     hot   money is set, or can be agreed this month, AND it is needed
           within a month AND a WhatsApp number was given
     cold  money is "not yet", or there is no fixed date
     warm  everything else
   `money` is 'set' | 'month' | 'compare' | 'none', `when` is
   'asap' | 'month' | 'quarter' | 'open', `phone` the normalised number
   ('' when none was given). Only hot and warm are offered a call. */
export function leadTemp({ money, when, phone }) {
  if (money === 'none' || when === 'open') return 'cold'
  if ((money === 'set' || money === 'month') && (when === 'asap' || when === 'month') && phone) return 'hot'
  return 'warm'
}
