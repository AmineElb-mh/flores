import { cn } from '@/lib/utils'
import type { CSSProperties } from 'react'
import { roseSize, visualRoseCount } from './roseMath'

export type RoseColor = 'rood' | 'roze' | 'wit' | 'mix'

const colorClass = { rood: '', roze: 'rose-pink', wit: 'rose-white' } as const

/** Mix: rood met roze en wit, vast patroon zodat het boeket niet flikkert tussen renders. */
function colorFor(color: RoseColor, i: number): keyof typeof colorClass {
  if (color !== 'mix') return color
  return (['rood', 'roze', 'rood', 'wit', 'roze'] as const)[i % 5]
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
 * Boeket uit CSS-rozen (radial gradients uit het design), gerangschikt in een
 * zonnebloemspiraal (gulden hoek). Vult een vierkant kader; schaalt mee met de breedte.
 */
export function RoseCluster({ count, color = 'rood', gypsophila = false, className, style }: RoseClusterProps) {
  const n = visualRoseCount(count)
  const golden = 137.508 * (Math.PI / 180)
  // Rozen worden kleiner naarmate er meer zijn, de cluster blijft binnen het kader.
  const size = roseSize(n)
  const spread = n === 1 ? 0 : (50 - size / 2 - 2) / Math.sqrt(n)

  const roses = Array.from({ length: n }, (_, i) => {
    const r = spread * Math.sqrt(i + 0.5)
    const a = i * golden
    // Buitenste rozen iets kleiner: geeft diepte
    const s = size * (1 - (i / n) * 0.12)
    return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a), s, c: colorFor(color, i) }
  })

  return (
    <div aria-hidden="true" className={cn('relative aspect-square', className)} style={style}>
      {gypsophila && <span className="gypsophila absolute inset-[2%]" />}
      {/* Van buiten naar binnen tekenen: middelste roos ligt bovenop */}
      {[...roses].reverse().map((rose, i) => (
        <span
          key={i}
          className={cn('rose absolute', colorClass[rose.c])}
          style={{
            width: `${rose.s}%`,
            height: `${rose.s}%`,
            left: `${rose.x - rose.s / 2}%`,
            top: `${rose.y - rose.s / 2}%`,
          }}
        />
      ))}
    </div>
  )
}

/** Losse roos voor composities. */
export function Rose({ color = 'rood', className }: { color?: Exclude<RoseColor, 'mix'>; className?: string }) {
  return <span aria-hidden="true" className={cn('rose block aspect-square', colorClass[color], className)} />
}

export function Gypsophila({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('gypsophila block aspect-square', className)} />
}
