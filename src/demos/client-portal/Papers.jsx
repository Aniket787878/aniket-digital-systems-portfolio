/* The sample papers, drawn. Real words for what gets read, grey bars for the
   rest. No emblem, no real country, bank or office. Sizes are in em from a
   base that never drops under 14px. */
import { facts, long, short } from './data.js'

function F({ k, lit, as: Tag = 'span', className = '', children }) {
  const on = lit === 'all' || (lit && lit.has(k))
  return <Tag data-f={k} className={`dp-f${on ? ' lit' : ''} ${className}`}>{children}</Tag>
}

const Bars = ({ w }) => (
  <div className="dp-bars" aria-hidden="true">
    {w.map((n, i) => <i key={i} style={{ width: `${n}%` }} />)}
  </div>
)

const Scrawl = ({ flip }) => (
  <svg className="dp-scrawl" viewBox="0 0 160 48" aria-hidden="true">
    <path d={flip
      ? 'M6 30c10-22 18-24 19-12s-8 22-2 20 17-24 24-22-4 22 4 20 14-16 19-15-2 14 6 13 18-12 26-13 12 8 22 6 24-12 46-9'
      : 'M5 36C20 12 30 4 34 9s-12 30-9 31 16-22 23-20-6 19 2 18 15-19 20-18-5 17 3 17 13-13 20-13-1 12 8 11 19-20 25-19-8 22 0 21 14-6 29-12'} />
  </svg>
)

const Silhouette = () => (
  <svg viewBox="0 0 70 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M8 90c1-17 11-23 20-26 3-1 3-5 2-8-5-4-8-11-8-19 0-11 6-17 13-17s13 6 13 17c0 8-3 15-8 19-1 3-1 7 2 8 9 3 19 9 20 26z" fill="#454c48" />
  </svg>
)

export const Tick = () => (
  <svg className="dp-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8" /></svg>
)

/* Fine wavy lines, the kind printed behind identity pages. */
const Weave = () => (
  <svg className="dp-weave" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 17 }, (_, i) => (
      <path key={i} d={`M-10 ${i * 18}C 60 ${i * 18 - 34} 130 ${i * 18 + 40} 210 ${i * 18}S 340 ${i * 18 - 30} 410 ${i * 18 + 6}`} />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={`e${i}`} cx="318" cy="118" rx={26 + i * 11} ry={60 - i * 5} />)}
  </svg>
)

function Passport({ lit, partner }) {
  const who = partner
    ? { name: 'Kapoor, Tara', born: '21 Jan 1995', no: 'S 000 0002', issued: facts.partnerIssued, expiry: facts.partnerExpiry }
    : { name: 'Kapoor, Arjun', born: '08 Aug 1993', no: 'S 000 0001', issued: facts.passportIssued, expiry: facts.passportExpiry }
  return (
    <>
      <Weave />
      <div className="dp-phead"><b className="dp-serif">Sample passport</b><span>Specimen</span></div>
      <div className="dp-pbody">
        <div className="dp-pface"><Silhouette /></div>
        <dl>
          <div className="wide"><dt>Name</dt><dd><F k="name" lit={lit}>{who.name}</F></dd></div>
          <div><dt>Born</dt><dd>{who.born}</dd></div>
          <div><dt>Number</dt><dd>{who.no}</dd></div>
          <div><dt>Issued</dt><dd>{who.issued}</dd></div>
          <div><dt>Valid until</dt><dd><F k="expiry" lit={lit}>{who.expiry}</F></dd></div>
        </dl>
      </div>
      <div className="dp-mrz" aria-hidden="true"><i /><i /></div>
    </>
  )
}

/* [day, length of the details bar, length of the amount bar]. A sheet shows as
   many whole rows as fit it (see .dp-table). */
const ROWS = [
  [2, 62, 16], [3, 44, 22], [4, 70, 12], [6, 38, 18], [7, 55, 14], [9, 66, 20], [11, 41, 12], [13, 58, 18],
  [15, 74, 16], [17, 47, 20], [19, 63, 14], [21, 36, 22], [23, 69, 12], [25, 52, 18], [26, 40, 14], [28, 61, 20]
]

function Bank({ lit }) {
  const from = facts.statementFrom
  return (
    <>
      <div className="dp-lhead">
        <span className="dp-mark" aria-hidden="true" />
        <b className="dp-serif">Sample bank</b>
      </div>
      <p className="dp-soft">Statement of account</p>
      <div className="dp-meta">
        <div><span className="dp-soft">Account holder</span><F k="name" lit={lit}>Arjun Kapoor</F></div>
        <div><span className="dp-soft">Period</span><F k="period" lit={lit}>{short(from)} to {long(facts.statementTo)}</F></div>
      </div>
      <div className="dp-table">
        <div className="dp-tr dp-th"><span>Date</span><span>Details</span><span>Amount</span></div>
        {ROWS.map(([d, a, b]) => (
          <div className="dp-tr" key={d}>
            <span>{short(new Date(from.getFullYear(), from.getMonth(), d))}</span>
            <i style={{ width: `${a}%` }} />
            <i style={{ width: `${b * 3}%` }} />
          </div>
        ))}
      </div>
      <F k="balance" lit={lit} as="div" className="dp-balance"><span>Closing balance</span><i aria-hidden="true" /></F>
    </>
  )
}

function Letter({ lit, kind }) {
  const head = {
    job: ['Sample company', 'To whom it may concern,', 'Meera Menon, HR manager'],
    leave: ['Sample company', 'To whom it may concern,', 'Meera Menon, HR manager'],
    admission: ['Sample college', 'Offer of a place', 'Admissions office'],
    invite: ['Neel Kapoor', 'To the visa officer,', 'Neel Kapoor']
  }[kind]
  const name = <F k="name" lit={lit}>Arjun Kapoor</F>
  return (
    <>
      <div className="dp-lhead"><b className="dp-serif">{head[0]}</b></div>
      <Bars w={[38, 29]} />
      <p className="dp-date">{facts.letterDate}</p>
      <p className="dp-salute">{head[1]}</p>
      {kind === 'job' && (
        <p>This is to confirm that {name} works with us as a <F k="role" lit={lit}>design engineer</F>, since 3 June 2022.</p>
      )}
      {kind === 'leave' && (
        <p>{name} works with us. Leave is approved from <F k="dates" lit={lit}>{facts.visitFrom} to {facts.visitTo}</F>.</p>
      )}
      {kind === 'admission' && (
        <p>We are pleased to offer {name} a place on our data systems course, starting <F k="start" lit={lit}>{facts.courseStart}</F>.</p>
      )}
      {kind === 'invite' && (
        <p>I invite my brother {name} to stay with me from <F k="dates" lit={lit}>{facts.visitFrom} to {facts.visitTo}</F>.</p>
      )}
      <div className="dp-fill">
        <Bars w={[97, 92, 95, 64]} />
        <Bars w={[94, 89, 40]} />
        <Bars w={[96, 91, 93, 57]} />
        <Bars w={[92, 95, 88, 72]} />
      </div>
      <div className="dp-sign">
        <span>Yours sincerely,</span>
        <F k="signed" lit={lit} as="div" className="dp-ink"><Scrawl flip={kind === 'invite' || kind === 'admission'} /></F>
        <span className="dp-soft">{head[2]}</span>
      </div>
    </>
  )
}

function Marriage({ lit }) {
  return (
    <div className="dp-cert">
      <p className="dp-soft">Sample registry office</p>
      <b className="dp-serif">Certificate of marriage</b>
      <p>This records that</p>
      <F k="name" lit={lit} as="p" className="dp-serif dp-names">Arjun Kapoor<br />and Tara Kapoor</F>
      <p>were married on</p>
      <p><F k="date" lit={lit}>12 February 2022</F></p>
      <Bars w={[80, 62]} />
      <div className="dp-certfoot">
        <Scrawl />
        <svg viewBox="0 0 80 80" className="dp-seal" aria-hidden="true">
          <circle cx="40" cy="40" r="36" /><circle cx="40" cy="40" r="30" strokeDasharray="2 4" /><circle cx="40" cy="40" r="18" />
          <path d="M28 40h24M40 28v24M32 32l16 16M48 32L32 48" />
        </svg>
        <Scrawl flip />
      </div>
    </div>
  )
}

function Photo({ lit }) {
  return (
    <div className="dp-print">
      <Silhouette />
      <F k="back" lit={lit} className="dp-zone dp-zone-back" />
      <F k="face" lit={lit} className="dp-zone dp-zone-face" />
    </div>
  )
}

const LABEL = {
  passport: 'Sample passport page', partner: 'Sample passport page, partner', bank: 'Sample bank statement', photo: 'Sample photo',
  job: 'Sample employment letter', leave: 'Sample leave letter', admission: 'Sample admission letter', invite: 'Sample invitation letter', marriage: 'Sample marriage certificate'
}

/* `cut` draws the bad photo of the sheet: its bottom right corner is gone. */
export function Paper({ kind, lit, cut, mark }) {
  const shape = kind === 'passport' || kind === 'partner' ? 'land' : kind === 'photo' ? 'photo' : 'port'
  return (
    <div className={`dp-sheet is-${shape} k-${kind}${cut ? ' is-cut' : ''}`} role="group" aria-label={LABEL[kind]}>
      <div className="dp-leaf">
        <div className="dp-in">
          {(kind === 'passport' || kind === 'partner') && <Passport lit={lit} partner={kind === 'partner'} />}
          {kind === 'bank' && <Bank lit={lit} />}
          {['job', 'leave', 'admission', 'invite'].includes(kind) && <Letter lit={lit} kind={kind} />}
          {kind === 'marriage' && <Marriage lit={lit} />}
          {kind === 'photo' && <Photo lit={lit} />}
        </div>
      </div>
      {cut && mark && (
        <div className="dp-missing">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M99 1V99H1z" /></svg>
          <span>Corner missing</span>
        </div>
      )}
    </div>
  )
}

/* The same papers, small: shapes only, no words to squint at. */
export function Thumb({ kind, className = '' }) {
  const shape = kind === 'passport' || kind === 'partner' ? 'land' : kind === 'photo' ? 'photo' : 'port'
  const [w, h] = shape === 'land' ? [56, 40] : shape === 'photo' ? [36, 46] : [40, 52]
  const line = (x, y, len, k) => <rect key={k ?? y} x={x} y={y} width={len} height="1.6" rx=".8" />
  return (
    <svg className={`dp-thumb ${className}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <rect className="bg" width={w} height={h} rx="1.5" />
      {shape === 'land' && <>
        {line(5, 5, 22)}<rect x="5" y="11" width="14" height="18" rx="1" opacity=".55" />
        {[13, 18, 23].map((y, i) => line(23, y, [24, 18, 27][i]))}{line(5, 33, 46)}{line(5, 36, 46, 'z')}
      </>}
      {shape === 'photo' && <>
        <rect x="3" y="3" width="30" height="40" opacity=".12" />
        <circle cx="18" cy="19" r="7" /><path d="M7 43c0-9 5-13 11-13s11 4 11 13z" />
      </>}
      {shape === 'port' && kind === 'marriage' && <>
        <rect x="3" y="3" width="34" height="46" fill="none" stroke="currentColor" strokeWidth=".8" />
        {line(11, 10, 18)}{line(9, 18, 22)}{line(12, 23, 16)}{line(10, 28, 20)}<circle cx="20" cy="39" r="5" opacity=".5" />
      </>}
      {shape === 'port' && kind === 'bank' && <>
        <rect x="5" y="5" width="5" height="5" />{line(13, 7, 16)}
        {[16, 21, 26, 31, 36].map((y) => <g key={y}>{line(5, y, 6, 'a')}{line(14, y, 13, 'b')}{line(30, y, 5, 'c')}</g>)}
        <rect x="22" y="43" width="13" height="3" />
      </>}
      {shape === 'port' && kind !== 'bank' && kind !== 'marriage' && <>
        <rect x="5" y="5" width="18" height="3" />
        {[14, 19, 23, 27, 31].map((y, i) => line(5, y, [14, 30, 28, 30, 19][i]))}
        <path d="M6 43c4-6 6 2 9-2s4 0 9-2" fill="none" stroke="currentColor" strokeWidth="1.1" />
      </>}
    </svg>
  )
}
