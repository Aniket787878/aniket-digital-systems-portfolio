/* The five daytime pieces, each a real part of a real screen drawn large.
   All names, bills and numbers are made up. A Swap shows its first value
   until the scene plays, then its second. */
function Swap({ a, b, className = '' }) {
  return <span className={`sw ${className}`.trim()}><i>{a}</i><i aria-hidden="true">{b}</i></span>
}

export function Beds() {
  return (
    <div className="scene s-bed on"><div className="set">
      <div className="pc main" data-sunpiece="">
        <p className="k">Free beds now</p>
        <div className="big"><Swap a="18" b="17" /> <small>free</small></div>
        <div className="wings">
          <div className="wing hit" id="banyan">Banyan <Swap className="n" a="9" b="8" /></div>
          <div className="wing">Lotus <span className="n">5</span></div>
          <div className="wing">Neem <span className="n">4</span></div>
        </div>
        <span className="made">Made-up data</span>
      </div>
      <div className="pc sup fly" data-to="banyan"><p className="k">Awaiting a bed</p><div className="who"><span className="av">NK</span>Nandini Kurup</div></div>
    </div></div>
  )
}

function Slot({ kind, top, name, from, to }) {
  return <div className={`bk ${kind}`} style={{ top }}>{name}<small>{from}<span className="to"> to {to}</span></small></div>
}

export function Calendar() {
  const row = (n) => `calc(var(--h)*${n} + 2px)`
  return (
    <div className="scene s-cal"><div className="set">
      <div className="pc main" data-sunpiece="">
        <div className="cal">
          <div className="hd" />
          <div className="hd"><i>KN</i><span>Kabir<s> Nair</s></span></div>
          <div className="hd"><i>LD</i><span>Leela<s> Dutta</s></span></div>
          <div className="hd"><i>TB</i><span>Tara<s> Bose</s></span></div>
          <div className="col hrs"><span style={{ top: 16 }}>10 AM</span><span style={{ top: 'var(--h)' }}>11 AM</span><span style={{ top: 'calc(var(--h)*2)' }}>12 PM</span></div>
          <div className="col"><Slot kind="b1" top="2px" name="Devika Rao" from="10:00" to="11:00" /><Slot kind="b2" top={row(2)} name="Arjun Kapoor" from="12:00" to="1:00" /></div>
          <div className="col"><Slot kind="b3" top={row(1.5)} name="Lata Pillai" from="11:30" to="12:30" /></div>
          <div className="col"><Slot kind="b2" top={row(1.5)} name="Meera Kulkarni" from="11:30" to="12:30" /></div>
        </div>
        <div className="now"><b>10:40</b></div>
      </div>
      <span className="made">Made-up data</span>
    </div></div>
  )
}

const TIMES = [
  ['KN', 'Kabir Nair', 'Sleep', ['4:30', '5:15', '6:00'], true],
  ['LD', 'Leela Dutta', 'Stress and mood', ['5:00', '5:45', '6:30']]
]

export function Website() {
  return (
    <div className="scene s-web"><div className="set">
      <div className="pc main" data-sunpiece="">
        <p className="k">Trouble sleeping</p>
        <h3>Two people can see you today.</h3>
        {TIMES.map(([av, name, does, times, pick]) => (
          <div className="fr" key={av}>
            <span className="av">{av}</span><span>{name}<small>{does}</small></span>
            <span className="ts">{times.map((t, i) => <span key={t} className={pick && i === 0 ? 'pick' : undefined}>{t}</span>)}</span>
          </div>
        ))}
        <span className="made">Made-up clinic</span>
      </div>
      <div className="pc sup"><p className="k">In the staff calendar</p><b>Today, 4:30 PM, Kabir Nair</b></div>
    </div></div>
  )
}

export function Note() {
  return (
    <div className="scene s-note"><div className="set">
      <div className="pc main" data-sunpiece="">
        <h3>Riya Menon</h3><p className="k">Today, 3:00 PM, 49 min</p>
        <p className="draft"><Swap a="Draft, not saved yet" b="Saved" /></p><hr />
        <h4>Session Recap</h4>
        <p className="rec"><span className="first">Client came in stretched by a heavy work week and worked through where the pressure is really coming from. </span>By the end they had a clearer, calmer plan for the next two weeks.</p>
        <span className="save">Save to client file</span>
        <span className="made">Made-up data</span>
      </div>
      <div className="pc sup"><div><b>Riya Menon</b><small>Today, 3:00 PM</small></div><span className="pill"><Swap a="Ready to check" b="Saved" /></span></div>
    </div></div>
  )
}

const BILLS = [
  ['Personal', '#0f8ac4', '20.8%', null, '₹15,250', '4 bills'],
  ['Studio', '#12a06a', '84.7%', '87.9%', ['₹61,971', '₹64,331'], ['7 bills', '8 bills']],
  ['Workshop', '#de6e3d', '100%', null, '₹73,160', '4 bills'],
  ['Rental flat', '#c4469a', '4.8%', null, '₹3,500', '1 bill'],
  ['No entity yet', '#8f99a8', '15.2%', '11.9%', ['₹11,100', '₹8,740'], ['3 bills', '2 bills']]
]
const show = (v) => (Array.isArray(v) ? <Swap a={v[0]} b={v[1]} /> : v)

export function Bills() {
  return (
    <div className="scene s-bill"><div className="set">
      <div className="pc main" data-sunpiece="" data-low="">
        <p className="k">Spent this month</p><div className="big">₹1,64,981</div>
        {BILLS.map(([name, c, w, w2, sum, count]) => (
          <div className="bl" key={name} id={name === 'Studio' ? 'studio' : undefined} style={{ '--c': c, '--w': w, ...(w2 && { '--w2': w2 }) }}>
            <span className="nm">{name}</span><span className="bar"><u /></span><b>{show(sum)}</b><em>{show(count)}</em>
          </div>
        ))}
        <span className="made">Made-up data</span>
      </div>
      <div className="pc sup paper fly" data-to="studio">
        <h3>Corner Stationers</h3><small>17 Dec 2026</small>
        <p>Printer paper x 4<span>1,200</span></p><p>Box files x 10<span>800</span></p><p>GST 18%<span>360</span></p>
        <p className="t">Total<span>2,360</span></p>
      </div>
    </div></div>
  )
}
