import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { roseSize, visualRoseCount } from './roseMath'
import { GYPSOPHILA_ID, ROSE_VIEWBOX, roseSymbolId, type RoseTone } from './roseGeometry'

export type RoseColor = RoseTone | 'mix'

/**
 * Een <use> naar een <symbol> begint standaard op (0,0) van de buitenste SVG.
 * Onze viewBox begint op -56, dus expliciet over de volle viewBox leggen.
 */
const USE_BOX = { x: -56, y: -56, width: 112, height: 112 } as const

/** Mix: rood met roze en wit, vast patroon zodat het boeket niet flikkert tussen renders. */
function toneFor(color: RoseColor, i: number): RoseTone {
  if (color !== 'mix') return color
  return (['rood', 'roze', 'rood', 'wit', 'roze'] as const)[i % 5]
}

/** Eén roos (SVG, bovenaanzicht). `rotate` geeft variatie tussen rozen. */
export function Rose({
  color = 'rood',
  rotate = 0,
  className,
  style,
}: {
  color?: RoseTone
  rotate?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox={ROSE_VIEWBOX}
      aria-hidden="true"
      focusable="false"
      className={cn('block aspect-square overflow-visible', className)}
      style={style}
    >
      <use
        href={`#${roseSymbolId(color)}`}
        {...USE_BOX}
        transform={rotate ? `rotate(${rotate})` : undefined}
      />
    </svg>
  )
}

export function Gypsophila({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={ROSE_VIEWBOX} aria-hidden="true" focusable="false" className={cn('block aspect-square', className)} style={style}>
      <use href={`#${GYPSOPHILA_ID}`} {...USE_BOX} />
    </svg>
  )
}

interface RoseClusterProps {
  /** Aantal rozen in het boeket. */
  count: number
  color?: RoseColor
  /** Gipskruid-rand achter de rozen. */
  gypsophila?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * Boeket van SVG-rozen in een zonnebloemspiraal (gulden hoek).
 * Vult een vierkant kader en schaalt mee met de breedte.
 */
export function RoseCluster({ count, color = 'rood', gypsophila = false, className, style }: RoseClusterProps) {
  const n = visualRoseCount(count)
  const golden = 137.508 * (Math.PI / 180)
  const size = roseSize(n) * 1.12 // compenseert de schaduwmarge in de viewBox
  const spread = n === 1 ? 0 : ((50 - size * 0.44) / Math.sqrt(n)) * 0.92

  const roses = Array.from({ length: n }, (_, i) => {
    const r = spread * Math.sqrt(i + 0.5)
    const a = i * golden
    const s = size * (1 - (i / n) * 0.12)
    return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a), s, tone: toneFor(color, i), rot: (i * 83) % 360 }
  })

  return (
    <div aria-hidden="true" className={cn('relative aspect-square', className)} style={style}>
      {gypsophila && <Gypsophila className="absolute inset-0 size-full" />}
      {/* Van buiten naar binnen tekenen: middelste roos ligt bovenop */}
      {[...roses].reverse().map((rose, i) => (
        <Rose
          key={i}
          color={rose.tone}
          rotate={rose.rot}
          className="absolute"
          style={{
            width: `${rose.s}%`,
            left: `${rose.x - rose.s / 2}%`,
            top: `${rose.y - rose.s / 2}%`,
          }}
        />
      ))}
    </div>
  )
}
