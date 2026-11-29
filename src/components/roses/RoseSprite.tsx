import {
  GYPSOPHILA_ID,
  gypsophilaFlorets,
  petalPath,
  ROSE_PALETTES,
  ROSE_RINGS,
  ROSE_VIEWBOX,
  roseCrescents,
  roseSymbolId,
  type RoseTone,
} from './roseGeometry'

const TONES = Object.keys(ROSE_PALETTES) as RoseTone[]
const CRESCENTS = roseCrescents()
const FLORETS = gypsophilaFlorets(170, 0)


function RoseSymbol({ tone }: { tone: RoseTone }) {
  const p = ROSE_PALETTES[tone]
  const id = roseSymbolId(tone)
  return (
    <symbol id={id} viewBox={ROSE_VIEWBOX}>
      {/* zachte schaduw onder de bloem (gradient, geen filter → goedkoop te animeren) */}
      <circle cx="2" cy="5" r="53" fill={`url(#${id}-shadow)`} />
      {ROSE_RINGS.map((ring, i) => {
        const d = petalPath(ring.len, ring.w)
        return Array.from({ length: ring.n }, (_, k) => {
          const rot = ring.offset + (360 / ring.n) * k
          return (
            <g key={`${i}-${k}`} transform={`rotate(${rot})`}>
              <path d={d} transform="translate(1.2 1.8)" fill={p.core} opacity={0.3} />
              <path d={d} fill={`url(#${id}-outer)`} stroke={p.rim} strokeWidth={0.7} strokeOpacity={0.6 - i * 0.15} />
            </g>
          )
        })
      })}
      <circle r="36" fill={`url(#${id}-bowl)`} opacity={0.9} />
      {CRESCENTS.map((c, i) => (
        <g key={i}>
          <path d={c.d} transform="translate(.9 1.3)" fill={p.core} opacity={0.45} />
          <path
            d={c.d}
            fill={`url(#${id}-crescent)`}
            stroke={p.rim}
            strokeWidth={0.6}
            strokeOpacity={0.7 - c.depth * 0.3}
            opacity={1 - c.depth * 0.15}
          />
        </g>
      ))}
    </symbol>
  )
}

/**
 * Verborgen SVG-sprite met de roos (rood/roze/wit) en gipskruid.
 * Eén keer renderen in de layout; daarna is elke roos maar één <use>.
 * Niet `display:none` — dan tekenen gradients niet in Chrome/Firefox.
 */
export function RoseSprite() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute', overflow: 'hidden' }}>
      <defs>
        {TONES.map((tone) => {
          const p = ROSE_PALETTES[tone]
          const id = roseSymbolId(tone)
          return (
            <g key={tone}>
              <radialGradient id={`${id}-shadow`}>
                <stop offset="0.78" stopColor={tone === 'wit' ? '#3c2814' : '#50000a'} stopOpacity={tone === 'wit' ? 0.16 : 0.32} />
                <stop offset="1" stopColor="#50000a" stopOpacity={0} />
              </radialGradient>
              <linearGradient id={`${id}-outer`} x1=".5" y1="1" x2=".5" y2="0">
                <stop offset="0" stopColor={p.shade} />
                <stop offset=".5" stopColor={p.base} />
                <stop offset="1" stopColor={p.edge} />
              </linearGradient>
              <radialGradient id={`${id}-bowl`}>
                <stop offset="0" stopColor={p.core} />
                <stop offset=".6" stopColor={p.shade} />
                <stop offset="1" stopColor={p.shade} stopOpacity={0} />
              </radialGradient>
              <linearGradient id={`${id}-crescent`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={p.edge} />
                <stop offset=".55" stopColor={p.base} />
                <stop offset="1" stopColor={p.shade} />
              </linearGradient>
            </g>
          )
        })}
      </defs>

      {TONES.map((tone) => (
        <RoseSymbol key={tone} tone={tone} />
      ))}

      <symbol id={GYPSOPHILA_ID} viewBox={ROSE_VIEWBOX}>
        <circle r="47" fill="#ece6dc" opacity={0.3} />
        {FLORETS.map((f, i) => (
          <circle key={`s${i}`} cx={f.x + 0.5} cy={f.y + 0.7} r={f.r} fill="#cfc5b4" opacity={0.55} />
        ))}
        {FLORETS.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={f.light > 0.45 ? '#ffffff' : '#f1ece3'} />
        ))}
      </symbol>
    </svg>
  )
}
