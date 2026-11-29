import { cn } from '@/lib/utils'
import type { CSSProperties, ElementType, ReactNode } from 'react'

/** [x, y, breedte] in designpixels. */
export type Box = readonly [x: number, y: number, w: number]

interface CanvasProps {
  /** Canvasmaat mobiel [breedte, hoogte] — referentie 390px. */
  m: readonly [number, number]
  /** Canvasmaat desktop [breedte, hoogte] — referentie 1440px (design). Vanaf 1024px actief. */
  d: readonly [number, number]
  className?: string
  children: ReactNode
}

/**
 * Asymmetrische compositie zoals in het design: elk kind wordt absoluut geplaatst
 * in designpixels, en schaalt mee met de breedte van het canvas.
 */
export function Canvas({ m, d, className, children }: CanvasProps) {
  const style = { '--mW': m[0], '--mH': m[1], '--dW': d[0], '--dH': d[1] } as CSSProperties
  return (
    <div className={cn('canvas', className)} style={style}>
      {children}
    </div>
  )
}

interface PlacedProps {
  /** Positie mobiel. Weglaten = alleen op desktop zichtbaar. */
  m?: Box
  /** Positie desktop. Weglaten = alleen op mobiel zichtbaar. */
  d?: Box
  as?: ElementType
  className?: string
  style?: CSSProperties
  children?: ReactNode
  [key: `aria-${string}`]: string | boolean | undefined
}

export function Placed({ m, d, as: Tag = 'div', className, style, children, ...rest }: PlacedProps) {
  const mm = m ?? d!
  const dd = d ?? m!
  const vars = {
    '--mx': mm[0],
    '--my': mm[1],
    '--mw': mm[2],
    '--dx': dd[0],
    '--dy': dd[1],
    '--dw': dd[2],
    ...style,
  } as CSSProperties
  const only = !m ? 'desktop' : !d ? 'mobile' : undefined
  return (
    <Tag className={cn('placed', className)} style={vars} data-only={only} {...rest}>
      {children}
    </Tag>
  )
}

/**
 * Zoals Canvas, maar schaalt mee met de hoogte van de ouder (die een flex-kolom met vaste hoogte moet zijn):
 * de compositie past altijd volledig op het scherm. Kinderen kunnen `cqw`-eenheden gebruiken
 * (1cqw = 1% van de canvasbreedte) voor tekst die mee moet schalen.
 */
export function FitCanvas({ m, d, className, children }: CanvasProps) {
  return (
    <div className="fit-box">
      <Canvas m={m} d={d} className={cn('fit-canvas', className)}>
        {children}
      </Canvas>
    </div>
  )
}
