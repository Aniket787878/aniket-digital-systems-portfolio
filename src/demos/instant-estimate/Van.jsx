/* The van, side on, with the long side cut open. One scale for all three
   sizes (1 unit = 1 cm), so a bigger van is visibly bigger. Ground is y = 0.
   The load floor is seen a touch from above: things further across the van
   stand a little higher and are drawn a little paler. */
import { useState } from 'react'
import { VANS } from './estimate.js'
import { Art } from './Art.jsx'

const VIEW = { w: 840, top: 385, h: 432 }
const X0 = 196 // inside face of the wall behind the cab
const FY = -96 // near edge of the load floor
const TILT = 0.13

const at = (x, y) => ({ transform: `translate(${x}px, ${y}px)` })
const box = (x, y, width, height) => ({ x, y, width, height })
const topOf = (van) => FY - van.H - van.W * TILT

function Wheel({ x, r }) {
  return (
    <g className="de-move" style={at(x, -r)}>
      <circle r={r + 7} fill="#141722" />
      <circle r={r} fill="#232733" className="de-edge" />
      <circle r={r * 0.62} fill="#c3c8d4" className="de-edge" />
      <circle r={r * 0.45} fill="#9aa1b1" />
      {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.3} cy={Math.sin((a * Math.PI) / 180) * r * 0.3} r={r * 0.07} fill="#3c4251" />)}
      <circle r={r * 0.13} fill="#e3e6ec" className="de-edge" />
    </g>
  )
}

function Cab() {
  return (
    <g>
      {/* body, glass, door, lamp, mirror, bumper, step */}
      <path className="de-edge" fill="#1f3fd1" d={`M16 ${FY + 36} V${FY - 34} Q17 ${FY - 56} 38 ${FY - 62} L52 ${FY - 66} L82 ${FY - 140} Q88 ${FY - 156} 106 ${FY - 156} H${X0 - 14} V${FY + 36} Z`} />
      <path fill="#152c98" d={`M16 ${FY + 4} H${X0 - 14} V${FY + 36} H16 Z`} />
      <path className="de-edge" fill="#c9d5fb" d={`M64 ${FY - 70} L89 ${FY - 134} Q93 ${FY - 143} 103 ${FY - 143} H${X0 - 34} V${FY - 70} Z`} />
      <path fill="#e6ecfd" d={`M112 ${FY - 141} H134 L106 ${FY - 72} H84 Z`} />
      <path className="de-edge" fill="none" d={`M60 ${FY - 60} H${X0 - 30} V${FY + 24} H74 Q70 ${FY + 2} 60 ${FY - 6} Z`} />
      <rect x={X0 - 62} y={FY - 46} width="20" height="6" rx="3" fill="#0f1f70" />
      <path d={`M70 ${FY - 76} L58 ${FY - 80}`} className="de-strut" />
      <rect x="48" y={FY - 112} width="13" height="38" rx="5" fill="#232733" className="de-edge" />
      <path fill="#f3f5ff" className="de-edge" d={`M17 ${FY - 34} Q19 ${FY - 49} 32 ${FY - 54} V${FY - 30} H17 Z`} />
      <rect x="6" y={FY + 14} width="44" height="28" rx="7" fill="#232733" />
      <rect x={X0 - 68} y={FY + 42} width="44" height="9" rx="3" fill="#232733" />
    </g>
  )
}

/* The near row is drawn crisp. Everything behind it fades back a step. */
const fade = (p, layered, width) => (p.near || (!layered && !p.z) ? 0 : 0.3 + (p.z / width) * 0.35)

/* Far things first, so near things cover them. */
const byDepth = (a, b) => b.z - a.z || a.y - b.y || a.x - b.x
const spot = (p) => at(X0 + p.x, FY - p.z * TILT - p.y - p.h)

export function Van({ vanIndex, items, mark, markFrom = 0, words, phantom = true, dims = true }) {
  const van = VANS[vanIndex]
  const next = VANS[vanIndex + 1]
  const top = topOf(van)
  const depth = van.W * TILT
  const end = X0 + van.L
  /* without the dimensions the drawing is cropped to the van itself */
  const width = dims ? VIEW.w : end + 40
  const r = vanIndex === 2 ? 46 : 39

  const layered = items.some((p) => p.near)

  /* Only things that were not there a moment ago drop in. */
  const sig = items.map((p) => p.key).join()
  const [memo, setMemo] = useState(() => ({ sig, keys: new Set(items.map((p) => p.key)), fresh: new Set() }))
  if (memo.sig !== sig) {
    setMemo({ sig, keys: new Set(items.map((p) => p.key)), fresh: new Set(items.filter((p) => !memo.keys.has(p.key)).map((p) => p.key)) })
  }

  return (
    <div className={`de-van${dims ? '' : ' de-nodims'}`}>
      <svg viewBox={`0 ${-VIEW.top} ${width} ${dims ? VIEW.h : VIEW.top + 6}`} role="img" aria-label={words}>
        <path d={`M0 1 H${width}`} className="de-ground" />
        <rect className="de-move" style={box(10, -3, end + 16, 7)} fill="#d6d2c9" rx="3.5" />

        {phantom && next && (
          <g className="de-phantom">
            <path d={`M${X0 + next.L + 10} ${FY + 14} V${topOf(next) - 12} H${X0 - 10}`} />
          </g>
        )}

        {/* chassis, tail lift */}
        <rect className="de-move" style={box(96, FY + 14, end - 96, 20)} fill="#232733" />
        <rect className="de-move" style={box(end - 4, FY + 24, 26, 12)} rx="3" fill="#232733" />

        {/* shell */}
        <rect className="de-move de-edge" style={box(X0 - 12, top - 12, van.L + 24, van.H + depth + 28)} rx="10" fill="#1f3fd1" />
        <rect className="de-move" style={box(X0 - 12, FY + 2, van.L + 24, 14)} fill="#152c98" />
        {/* the space over the cab */}
        <path className="de-edge" fill="#1f3fd1" d={`M${X0 - 12} ${top - 12} H${X0 - 70} Q${X0 - 92} ${top - 12} ${X0 - 92} ${top + 10} V${FY - 176} Q${X0 - 92} ${FY - 162} ${X0 - 78} ${FY - 162} H${X0 - 12} Z`} />

        {/* inside: back wall, ribs, lashing rails, floor */}
        <rect className="de-move" style={box(X0, top, van.L, van.H)} fill="#e6e8f1" />
        {Array.from({ length: 9 }, (_, i) => (i + 1) * 60).map((x) => (
          <rect key={x} className="de-move de-fade" style={box(X0 + Math.min(x, van.L - 2), top, 2, van.H)} opacity={x < van.L - 10 ? 1 : 0} fill="#d5d8e5" />
        ))}
        {[0.34, 0.66].map((f) => (
          <g key={f}>
            <rect className="de-move" style={box(X0, FY - depth - van.H * f, van.L, 7)} fill="#cdd1e0" />
            <path className="de-slots de-move" style={at(X0, FY - depth - van.H * f + 3.5)} d={`M8 0 H${van.L - 8}`} />
          </g>
        ))}
        <rect className="de-move" style={box(X0, FY - depth, van.L, depth)} fill="#c3c7d6" />
        <rect className="de-move" style={box(X0, FY - 1, van.L, 3)} fill="#8a90a6" />

        <g>
          {[...items].sort(byDepth).map((p) => (
            <g key={p.key} className="de-item" style={spot(p)}>
              <g className={memo.fresh.has(p.key) ? 'de-drop' : undefined}>
                {/* a table carried on top of the load goes legs up */}
                <g transform={p.y && (p.type === 'table' || p.type === 'coffee') ? `translate(0 ${p.h}) scale(1 -1)` : undefined}>
                  <Art type={p.type} />
                </g>
                <rect width={p.w} height={p.h} fill="#e6e8f1" opacity={fade(p, layered, van.W)} className="de-no" />
              </g>
            </g>
          ))}
        </g>
        {/* hidden-line outline of the kind being looked at, over everything */}
        {items.filter((p) => p.type === mark && p.n >= markFrom).map((p) => (
          <rect key={p.key} className="de-mark" style={spot(p)} width={p.w} height={p.h} rx="4" />
        ))}

        <Cab />
        {/* rear frame and lamp */}
        <rect className="de-move de-edge" style={box(end, top - 2, 12, van.H + depth + 18)} fill="#152c98" />
        <rect className="de-move" style={box(end + 3, FY - 30, 6, 22)} rx="2" fill="#f3f5ff" />

        <Wheel x={80} r={r} />
        <Wheel x={end - 84} r={r} />
        <g className="de-fade" opacity={vanIndex === 2 ? 1 : 0}><Wheel x={end - 186} r={r} /></g>

        {dims && (
          <g className="de-dim">
            <path className="de-move" style={at(X0, 30)} d="M0 -9 V9" />
            <path className="de-move" style={at(end, 30)} d="M0 -9 V9" />
            <rect className="de-move" style={box(X0, 29.4, van.L, 1.2)} />
          </g>
        )}
      </svg>
      {phantom && next && (
        <span className="de-ghost" style={{ left: `${((X0 + next.L + 10) / VIEW.w) * 100}%`, top: `${((VIEW.top + topOf(next) - 12) / VIEW.h) * 100}%` }}>{next.name}</span>
      )}
      {dims && (
        <span className="de-dimtext" style={{ left: `${((X0 + van.L / 2) / VIEW.w) * 100}%`, top: `${((VIEW.top + 30) / VIEW.h) * 100}%` }}>
          {(van.L / 100).toFixed(1)} m long, {(van.H / 100).toFixed(1)} m high
        </span>
      )}
    </div>
  )
}
