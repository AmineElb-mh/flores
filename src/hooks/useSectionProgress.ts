import { animate, useInView, useMotionValue, useScroll, type MotionValue } from 'motion/react'
import { useEffect, type RefObject } from 'react'
import { useMediaQuery } from './useMediaQuery'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

type Offset = NonNullable<Parameters<typeof useScroll>[0]>['offset']

/**
 * Scrollvoortgang (0 → 1) van een element, voor scroll-gekoppelde animaties (alleen transform/opacity).
 * Bij prefers-reduced-motion geeft dit een vaste waarde (`reducedValue`), dus een statische eindstand.
 * Op mobiel (< lg) is scroll-gekoppelde animatie uit, want samen met dvh hapert die: daar staat de waarde vast op
 * `reducedValue`, of — met `intro` — loopt hij één keer op tijd (niet op scroll) van 0 naar `reducedValue` zodra de sectie in beeld komt.
 */
export function useSectionProgress(
  target: RefObject<HTMLElement | null>,
  offset: Offset,
  reducedValue = 0,
  intro = false,
): MotionValue<number> {
  const { scrollYProgress } = useScroll({ target, offset })
  const reduced = usePrefersReducedMotion()
  const mobile = useMediaQuery('(max-width: 1023.98px)')
  const inView = useInView(target, { once: true, amount: 0.4 })
  const fixed = useMotionValue(intro && !reduced ? 0 : reducedValue)
  useEffect(() => {
    if (!intro || reduced || !mobile || !inView) return
    const controls = animate(fixed, reducedValue, { duration: 1.4, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [intro, reduced, mobile, inView, fixed, reducedValue])
  return reduced || mobile ? fixed : scrollYProgress
}
