import { site } from '../data.js'
import { useDocumentTitle } from '../useDocumentTitle.js'
import { useSky } from '../sky/useSky.js'
import './plain.css'

/* States only what the site really does. No compliance claims: nothing here
   has been audited. */
const PARTS = [
  ['What you send', 'Your answers, your name, your email, your business name or website, and your WhatsApp number if you give it. The page you came from and the time are saved with it. The forms set no tracking cookies.'],
  ['Why', 'To write your plan and to reply to you. It is never sold, shared for marketing or added to a mailing list.'],
  ['Where it goes', 'To an automated workflow I run, which saves it and sends it to my inbox. If you write on WhatsApp or by email, it stays in that chat or inbox.'],
  ['Visit counts', 'The site counts page visits with Vercel Web Analytics. It sets no cookies and does not follow you to other sites.'],
  ['How long', 'If we do not work together, your details are deleted 12 months after our last contact. If we do, they are kept while we work together.']
]

export default function PrivacyPage() {
  useDocumentTitle('Privacy · Aniket')
  useSky(32, 34)
  return (
    <div className="wrap plain">
      <h1 className="h-xl">What happens to what you send.</h1>
      <dl>
        {PARTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
        <div><dt>Delete it sooner</dt><dd>Email <a className="wa" href={`mailto:${site.email}`}>{site.email}</a> and ask. I will delete it and confirm.</dd></div>
      </dl>
    </div>
  )
}
