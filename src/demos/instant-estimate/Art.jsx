/* Every item as a flat side drawing, in centimetres, filling its own box from
   0,0 (top left) to w,h. Two or three tones an object, one line weight (set in
   demo.css). Cardboard brown is for boxes only, cobalt for the van only. */
import { ITEMS } from './estimate.js'

const R = ({ x, y, w, h, f, r = 0, o }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={f} className={o ? 'de-no' : undefined} />
const L = ({ d, o = 0.55 }) => <path d={d} fill="none" strokeOpacity={o} />
const C = ({ x, y, r, f, o }) => <circle cx={x} cy={y} r={r} fill={f} className={o ? 'de-no' : undefined} />

/* greys for wood, slates for cloth, near whites for appliances */
const WOOD = '#cdc7bc'; const WOOD2 = '#b4ac9f'; const WOOD3 = '#948c80'
const CLOTH = '#8f9bb0'; const CLOTH2 = '#aab5c7'; const CLOTH3 = '#77839a'
const WHITE = '#f7f8fa'; const WHITE2 = '#dde1e8'; const WHITE3 = '#bfc5d1'
const METAL = '#a7afbd'; const METAL2 = '#868fa0'
const DARK = '#2c303b'; const DARK2 = '#464c5b'

const legs = (w, h, tall, inset = 6, width = 5) => (
  <>
    <R x={inset} y={h - tall} w={width} h={tall} f={DARK2} />
    <R x={w - inset - width} y={h - tall} w={width} h={tall} f={DARK2} />
  </>
)

function seat(w, h, cushions) {
  const arm = w > 120 ? 22 : 17
  const each = (w - arm * 2) / cushions
  return (
    <>
      {legs(w, h, 9, 8, 7)}
      {Array.from({ length: cushions }, (_, i) => <R key={i} x={arm + i * each} y={0} w={each} h={50} r={8} f={CLOTH} />)}
      <R x={2} y={55} w={w - 4} h={h - 64} r={3} f={CLOTH3} />
      {Array.from({ length: cushions }, (_, i) => <R key={i} x={arm + i * each} y={46} w={each} h={16} r={5} f={CLOTH2} />)}
      <R x={0} y={30} w={arm} h={h - 39} r={9} f={CLOTH3} />
      <R x={w - arm} y={30} w={arm} h={h - 39} r={9} f={CLOTH3} />
      <L d={`M4 40 H${arm - 4} M${w - arm + 4} 40 H${w - 4}`} />
    </>
  )
}

function bed(w, h) {
  return (
    <>
      {legs(w, h, 9, 4, 8)}
      <R x={0} y={0} w={11} h={h - 8} r={3} f={WOOD3} />
      <R x={w - 7} y={h - 34} w={7} h={26} r={2} f={WOOD3} />
      <R x={11} y={h - 27} w={w - 18} h={18} f={WOOD2} />
      <R x={11} y={h - 50} w={w - 18} h={23} r={6} f={WHITE} />
      <R x={w * 0.34} y={h - 52} w={w * 0.66 - 7} h={21} r={6} f={CLOTH2} />
      <R x={15} y={h - 62} w={42} h={13} r={6} f={WHITE} />
      <L d={`M14 ${h - 39} H${w * 0.34} M${w * 0.34 + 12} ${h - 52} V${h - 31}`} o={0.35} />
    </>
  )
}

function drawersFront(x, y, w, h, n, f) {
  const each = h / n
  return Array.from({ length: n }, (_, i) => (
    <g key={i}>
      <R x={x} y={y + i * each} w={w} h={each} f={f} />
      <R x={x + w / 2 - 9} y={y + i * each + each * 0.42} w={18} h={3} f={DARK2} o />
    </g>
  ))
}

const DRAW = {
  sofa: (w, h) => seat(w, h, 3),
  armchair: (w, h) => seat(w, h, 1),
  bed,
  single: bed,
  tvunit: (w) => (
    <>
      <R x={14} y={0} w={w - 28} h={57} r={2} f={DARK} />
      <R x={18} y={4} w={w - 36} h={49} f={DARK2} />
      <path d={`M${w * 0.55} 5 H${w - 20} V40 Z`} fill="#575e70" className="de-no" />
      <R x={w / 2 - 5} y={57} w={10} h={7} f={DARK2} />
      {legs(w, 108, 9)}
      <R x={0} y={64} w={w} h={35} f={WOOD} />
      <R x={0} y={64} w={w} h={6} f={WOOD2} />
      <L d={`M${w / 3} 70 V99 M${(w / 3) * 2} 70 V99`} />
      <L d={`M${w / 3 - 10} 84 H${w / 3 - 3} M${w / 3 + 3} 84 H${w / 3 + 10} M${(w / 3) * 2 + 3} 84 H${(w / 3) * 2 + 10}`} o={0.9} />
    </>
  ),
  bookshelf: (w, h) => (
    <>
      <R x={0} y={0} w={w} h={h} f={WOOD2} />
      <R x={5} y={5} w={w - 10} h={h - 14} f={WOOD3} />
      {[0, 1, 2, 3, 4].map((s) => {
        const base = 37 + s * 33.5
        const books = [[8, 6, 25], [14, 8, 22], [22, 5, 27], [27, 7, 20], [44 - s * 4, 6, 24], [50 - s * 4, 8, 26], [62, 5, 21]]
        return (
          <g key={s}>
            {books.filter((_, i) => (i + s) % 6 !== 4).map(([x, bw, bh], i) => <R key={i} x={x} y={base - bh} w={bw} h={bh} f={[WHITE2, CLOTH, WHITE, METAL, CLOTH2][(i + s) % 5]} />)}
            <R x={5} y={base} w={w - 10} h={4} f={WOOD} />
          </g>
        )
      })}
    </>
  ),
  coffee: (w, h) => (
    <>
      <R x={8} y={8} w={6} h={h - 8} f={DARK2} />
      <R x={w - 14} y={8} w={6} h={h - 8} f={DARK2} />
      <R x={14} y={28} w={w - 28} h={4} f={WOOD2} />
      <R x={0} y={0} w={w} h={9} r={3} f={WOOD} />
    </>
  ),
  piano: (w, h) => (
    <>
      <R x={6} y={6} w={w - 12} h={h - 14} f={DARK} />
      <R x={0} y={0} w={w} h={9} r={2} f={DARK2} />
      <R x={14} y={18} w={w - 28} h={33} f={DARK2} />
      <R x={3} y={58} w={w - 6} h={17} f={DARK2} />
      <R x={10} y={61} w={w - 20} h={9} f={WHITE} />
      {Array.from({ length: 17 }, (_, i) => <R key={i} x={15 + i * 7.3} y={61} w={3} h={5.5} f={DARK} o />)}
      <R x={8} y={75} w={8} h={h - 83} f={DARK2} />
      <R x={w - 16} y={75} w={8} h={h - 83} f={DARK2} />
      <R x={6} y={h - 10} w={w - 12} h={6} f={DARK2} />
      <R x={w / 2 - 14} y={h - 15} w={8} h={3} f={METAL} />
      <R x={w / 2 + 6} y={h - 15} w={8} h={3} f={METAL} />
      {[14, w - 14].map((x) => <C key={x} x={x} y={h - 3} r={3} f={METAL2} />)}
    </>
  ),
  wardrobe: (w, h) => (
    <>
      <R x={6} y={h - 8} w={w - 12} h={8} f={WOOD3} />
      <R x={0} y={0} w={w} h={h - 8} f={WOOD} />
      <R x={0} y={0} w={w} h={10} f={WOOD2} />
      <R x={5} y={15} w={w / 2 - 7} h={h - 62} f={WOOD} />
      <R x={w / 2 + 2} y={15} w={w / 2 - 7} h={h - 62} f={WOOD} />
      <R x={w / 2 - 8} y={h * 0.42} w={3} h={20} f={DARK2} o />
      <R x={w / 2 + 5} y={h * 0.42} w={3} h={20} f={DARK2} o />
      {drawersFront(5, h - 43, w - 10, 31, 1, WOOD2)}
    </>
  ),
  drawers: (w, h) => (
    <>
      {legs(w, h, 8)}
      <R x={0} y={0} w={w} h={h - 8} f={WOOD2} />
      {drawersFront(5, 9, w - 10, h - 21, 4, WOOD)}
      <R x={0} y={0} w={w} h={6} f={WOOD3} />
    </>
  ),
  fridge: (w, h) => (
    <>
      {legs(w, h, 5, 5, 9)}
      <R x={0} y={0} w={w} h={h - 4} r={6} f={WHITE} />
      <R x={w - 11} y={3} w={8} h={h - 11} r={3} f={WHITE2} o />
      <L d={`M0 62 H${w}`} o={1} />
      <R x={8} y={30} w={5} h={24} r={2} f={DARK2} />
      <R x={8} y={70} w={5} h={40} r={2} f={DARK2} />
    </>
  ),
  washer: (w, h) => (
    <>
      {legs(w, h, 4, 5, 8)}
      <R x={0} y={0} w={w} h={h - 3} r={4} f={WHITE} />
      <R x={0} y={0} w={w} h={17} r={4} f={WHITE2} />
      <C x={w - 11} y={8.5} r={5} f={WHITE} />
      <R x={6} y={5} w={22} h={7} r={1} f={DARK2} />
      <C x={w / 2} y={49} r={22} f={WHITE3} />
      <C x={w / 2} y={49} r={15} f="#8d9bb8" />
      <path d={`M${w / 2 - 10} 45 A11 11 0 0 1 ${w / 2 + 2} 38`} fill="none" stroke={WHITE} strokeOpacity={0.9} />
    </>
  ),
  table: (w, h) => (
    <>
      <path d={`M9 12 H18 L16 ${h} H11 Z M${w - 18} 12 H${w - 9} L${w - 11} ${h} H${w - 16} Z`} fill={WOOD3} />
      <R x={14} y={8} w={w - 28} h={9} f={WOOD2} />
      <R x={0} y={0} w={w} h={8} r={2} f={WOOD} />
    </>
  ),
  chair: (w, h) => (
    <>
      <path d={`M5 0 H11 L11 ${h} H6 Z`} fill={WOOD3} />
      <path d={`M${w - 9} 50 H${w - 3} L${w - 1} ${h} H${w - 6} Z`} fill={WOOD3} />
      <R x={11} y={8} w={4} h={30} f={WOOD} />
      <L d={`M11 ${h - 18} H${w - 5}`} />
      <R x={4} y={46} w={w - 5} h={8} r={3} f={WOOD2} />
    </>
  ),
  box: (w, h) => (
    <>
      <R x={0} y={0} w={w} h={h} f="#c79a68" />
      <R x={w - 9} y={0} w={9} h={h} f="#b38553" />
      <R x={w * 0.36} y={0} w={11} h={14} f="#e2c6a0" />
      <R x={7} y={h - 14} w={14} h={7} f="#eddabd" />
      <L d={`M0 6 H${w}`} o={0.3} />
    </>
  ),
  desk: (w, h) => (
    <>
      <R x={8} y={7} w={7} h={h - 7} f={DARK2} />
      <R x={w - 48} y={7} w={40} h={h - 12} f={WHITE2} />
      {drawersFront(w - 45, 11, 34, h - 20, 3, WHITE)}
      <R x={w - 45} y={h - 5} w={6} h={5} f={DARK2} />
      <R x={w - 17} y={h - 5} w={6} h={5} f={DARK2} />
      <R x={15} y={14} w={w - 63} h={24} f={WHITE3} />
      <R x={0} y={0} w={w} h={8} r={2} f={WOOD} />
    </>
  ),
  officechair: (w, h) => (
    <>
      <path d={`M10 0 Q2 24 12 50 L20 48 Q14 24 19 2 Z`} fill={DARK2} />
      <L d={`M15 46 V62 H22`} o={1} />
      <R x={12} y={56} w={w - 16} h={11} r={5} f={DARK} />
      <R x={w / 2 - 3} y={67} w={7} h={22} f={METAL} />
      <path d={`M${w / 2 - 3} 85 L8 92 V95 H${w - 8} V92 L${w / 2 + 4} 85 Z`} fill={DARK2} />
      {[10, w / 2, w - 10].map((x) => <C key={x} x={x} y={h - 5} r={5} f={DARK} />)}
    </>
  ),
  cabinet: (w, h) => (
    <>
      <R x={0} y={0} w={w} h={h} r={2} f={METAL2} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <R x={4} y={5 + i * 42} w={w - 8} h={39} f={METAL} />
          <R x={w / 2 - 8} y={11 + i * 42} w={16} h={7} f={WHITE} />
          <R x={w / 2 - 9} y={25 + i * 42} w={18} h={3} f={DARK} o />
        </g>
      ))}
    </>
  ),
  shelving: (w, h) => (
    <>
      <R x={0} y={0} w={5} h={h} f={METAL2} />
      <R x={w - 5} y={0} w={5} h={h} f={METAL2} />
      {[2, 46, 90, 134].map((y, s) => (
        <g key={y}>
          {[0, 1, 2, 3].filter((i) => (i + s) % 4 !== 3).map((i) => <R key={i} x={9 + i * 18.5} y={y + 10 + (i % 2) * 3} w={15} h={29 - (i % 2) * 3} f={[CLOTH, WHITE2, CLOTH2][(i + s) % 3]} />)}
          <R x={3} y={y + 39} w={w - 6} h={5} f={METAL} />
        </g>
      ))}
      <R x={0} y={0} w={w} h={5} f={METAL} />
    </>
  ),
  meeting: (w, h) => (
    <>
      {[46, w - 58].map((x) => (
        <g key={x}>
          <R x={x} y={9} w={12} h={h - 14} f={DARK2} />
          <R x={x - 16} y={h - 6} w={44} h={6} r={2} f={DARK} />
        </g>
      ))}
      <R x={20} y={9} w={w - 40} h={6} f={WOOD3} />
      <R x={0} y={0} w={w} h={10} r={4} f={WOOD} />
    </>
  ),
  mchair: (w, h) => (
    <>
      <L d={`M9 46 V${h - 2} H${w - 4}`} o={1} />
      <L d={`M${w - 12} 50 L${w - 4} ${h - 2}`} o={1} />
      <path d={`M6 2 Q3 0 12 0 L18 44 H9 Z`} fill={CLOTH3} />
      <R x={7} y={43} w={w - 9} h={11} r={4} f={CLOTH} />
    </>
  ),
  whiteboard: (w, h) => (
    <>
      <R x={16} y={80} w={5} h={h - 88} f={METAL2} />
      <R x={w - 21} y={80} w={5} h={h - 88} f={METAL2} />
      {[18, w - 18].map((x) => <C key={x} x={x} y={h - 5} r={5} f={DARK} />)}
      <R x={0} y={0} w={w} h={82} r={3} f={METAL} />
      <R x={5} y={5} w={w - 10} h={70} f={WHITE} />
      <L d="M18 22 H82 M18 34 H64 M18 46 H74 M104 52 L118 36 L130 44 L144 22" o={0.3} />
    </>
  ),
  printer: (w, h) => (
    <>
      <R x={4} y={48} w={w - 8} h={h - 53} f={WHITE2} />
      {drawersFront(8, 54, w - 16, 44, 2, WHITE)}
      <R x={6} y={h - 6} w={9} h={6} f={DARK2} />
      <R x={w - 15} y={h - 6} w={9} h={6} f={DARK2} />
      <R x={0} y={14} w={w} h={36} r={3} f={WHITE} />
      <R x={10} y={30} w={w - 20} h={7} f={DARK2} />
      <R x={2} y={4} w={w - 4} h={10} r={2} f={METAL2} />
      <R x={w - 22} y={18} w={16} h={7} r={1} f="#8d9bb8" />
    </>
  ),
  safe: (w, h) => (
    <>
      <R x={0} y={0} w={w} h={h - 4} r={4} f={DARK2} />
      <R x={6} y={6} w={w - 12} h={h - 16} r={2} f="#5a6172" />
      <C x={w * 0.4} y={h * 0.44} r={10} f={METAL} />
      <C x={w * 0.4} y={h * 0.44} r={3} f={DARK} />
      <R x={w * 0.64} y={h * 0.36} w={5} h={18} r={2} f={METAL} />
      {legs(w, h, 4, 5, 9)}
    </>
  ),
  server: (w, h) => (
    <>
      {legs(w, h, 6, 4, 9)}
      <R x={0} y={0} w={w} h={h - 5} r={2} f={DARK} />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <R x={7} y={9 + i * 17.5} w={w - 14} h={13} f={DARK2} />
          <R x={11} y={14 + i * 17.5} w={4} h={3} f="#7fd1a0" o />
          <R x={24} y={14 + i * 17.5} w={w - 38} h={3} f={METAL2} o />
        </g>
      ))}
    </>
  )
}

/* The drawing alone, for use inside a bigger SVG. */
export function Art({ type }) {
  const { w, h } = ITEMS[type]
  return <g className="de-art">{DRAW[type](w, h)}</g>
}

/* A list picture. Every one is at the same scale, standing on one floor. */
export function Thumb({ type }) {
  const { w, h } = ITEMS[type]
  return (
    <svg className="de-thumb" viewBox="0 0 250 208" aria-hidden="true" focusable="false">
      <path d="M0 204.5 H250" className="de-floorline" />
      <g transform={`translate(${(250 - w) / 2} ${204 - h})`}>
        {type === 'box' ? (
          <>
            <g transform="translate(-28 0)"><Art type="box" /></g>
            <g transform="translate(26 0)"><Art type="box" /></g>
            <g transform="translate(-2 -40)"><Art type="box" /></g>
          </>
        ) : <Art type={type} />}
      </g>
    </svg>
  )
}
