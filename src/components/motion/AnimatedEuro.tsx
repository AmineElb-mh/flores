import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { formatEuro } from '@/lib/format'

/**
 * Bedrag dat vloeiend naar de nieuwe waarde telt. Visueel (aria-hidden): gebruik ernaast een
 * statisch aria-live-element met de eindwaarde, zodat schermlezers niet elk tussenbedrag voorlezen.
 */
export function AnimatedEuro({ cents, className }: { cents: number; className?: string }) {
  const reduced = usePrefersReducedMotion()
  const target = useMotionValue(cents)
  const spring = useSpring(target, { stiffness: 170, damping: 26, restDelta: 0.5 })
  const text = useTransform(spring, (v) => formatEuro(Math.abs(v - cents) < 1 ? cents : Math.round(v / 100) * 100))

  useEffect(() => {
    target.set(cents)
    if (reduced) spring.jump(cents)
  }, [cents, reduced, target, spring])

  return (
    <motion.span aria-hidden="true" className={className}>
      {text}
    </motion.span>
  )
}
