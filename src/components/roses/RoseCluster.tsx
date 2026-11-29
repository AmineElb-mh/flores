import { motion, useTransform, type MotionValue } from 'motion/react'
import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { roseSize, visualRoseCount } from './roseMath'
import { GYPSOPHILA_ID, ROSE_VIEWBOX, roseSymbolId, type RoseTone } from './roseGeometry'

/**
 * Een <use> naar een <symbol> begint standaard op (0,0) van de buitenste SVG.
 * Onze viewBox begint op -56, dus expliciet over de volle viewBox leggen.
 */
const USE_BOX = { x: -56, y: -56, width: 112, height: 112 } as const

/** Twee kleuren: vast, gelijkmatig patroon zodat het boeket niet flikkert tussen renders. */
function toneFor(colors: readonly RoseTone[], i: number): RoseTone {
  return colors[i % colors.length] ?? 'rood'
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

/** Roos die tussen start en einde van de scrollvoortgang opengroeit (alleen transform + opacity). */
function GrowRose({
  progress,
  index,
  total,
  tone,
  rot,
  box,
}: {
  progress: MotionValue<number>
  index: number
  total: number
  tone: RoseTone
  rot: number
  box: CSSProperties
}) {
  // Van het hart naar buiten: roos 0 eerst, de buitenste laatst
  const start = (index / total) * 0.7
  const end = start + 0.3
  const scale = useTransform(progress, [start, end], [0.15, 1])
  const opacity = useTransform(progress, [start, start + 0.18], [0, 1])
  return (
    <motion.div className="absolute" style={{ ...box, scale, opacity }}>
      <Rose color={tone} rotate={rot} className="w-full" />
    </motion.div>
  )
}

function GrowGypsophila({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.35, 0.9], [0, 1])
  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      <Gypsophila className="size-full" />
    </motion.div>
  )
}

interface RoseClusterProps {
  /** Scrollvoortgang 0 → 1: de rozen bloeien één voor één open. Weglaten = meteen compleet. */
  progress?: MotionValue<number>
  /** Aantal rozen in het boeket. */
  count: number
  /** 1 of 2 kleuren. */
  colors?: readonly RoseTone[]
  /** Gipskruid-rand achter de rozen. */
  gypsophila?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * Boeket van SVG-rozen in een zonnebloemspiraal (gulden hoek).
 * Vult een vierkant kader en schaalt mee met de breedte.
 */
export function RoseCluster({ count, colors = ['rood'], gypsophila = false, progress, className, style }: RoseClusterProps) {
  const n = visualRoseCount(count)
  const golden = 137.508 * (Math.PI / 180)
  const size = roseSize(n) * 1.12 // compenseert de schaduwmarge in de viewBox
  const spread = n === 1 ? 0 : ((50 - size * 0.44) / Math.sqrt(n)) * 0.92

  const roses = Array.from({ length: n }, (_, i) => {
    const r = spread * Math.sqrt(i + 0.5)
    const a = i * golden
    const s = size * (1 - (i / n) * 0.12)
    return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a), s, tone: toneFor(colors, i), rot: (i * 83) % 360 }
  })

  const ordered = roses.map((r, i) => ({ ...r, i })).reverse() // buitenste eerst tekenen: het hart ligt bovenop

  return (
    <div aria-hidden="true" className={cn('relative aspect-square', className)} style={style}>
      {gypsophila &&
        (progress ? <GrowGypsophila progress={progress} /> : <Gypsophila className="absolute inset-0 size-full" />)}
      {ordered.map((rose) => {
        const box = { width: `${rose.s}%`, left: `${rose.x - rose.s / 2}%`, top: `${rose.y - rose.s / 2}%` }
        return progress ? (
          <GrowRose key={rose.i} progress={progress} index={rose.i} total={n} tone={rose.tone} rot={rose.rot} box={box} />
        ) : (
          <Rose key={rose.i} color={rose.tone} rotate={rose.rot} className="absolute" style={box} />
        )
      })}
    </div>
  )
}
