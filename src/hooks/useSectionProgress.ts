import { useMotionValue, useScroll, type MotionValue } from 'motion/react'
import type { RefObject } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

type Offset = NonNullable<Parameters<typeof useScroll>[0]>['offset']

/**
 * Scrollvoortgang (0 → 1) van een element, voor scroll-gekoppelde animaties (alleen transform/opacity).
 * Bij prefers-reduced-motion geeft dit een vaste waarde (`reducedValue`), dus een statische eindstand.
 */
export function useSectionProgress(
  target: RefObject<HTMLElement | null>,
  offset: Offset,
  reducedValue = 0,
): MotionValue<number> {
  const { scrollYProgress } = useScroll({ target, offset })
  const reduced = usePrefersReducedMotion()
  const fixed = useMotionValue(reducedValue)
  return reduced ? fixed : scrollYProgress
}
