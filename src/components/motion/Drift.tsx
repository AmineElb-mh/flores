import { motion, useTransform, type MotionValue } from 'motion/react'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

/** Parallax: beweegt `distance` px verticaal naarmate `progress` van 0 naar 1 gaat. */
export function Drift({
  progress,
  distance,
  className,
  children,
}: {
  progress: MotionValue<number>
  distance: number
  className?: string
  children: ReactNode
}) {
  const y = useTransform(progress, [0, 1], [0, distance])
  return (
    <motion.div style={{ y }} className={className}>
      {children}
    </motion.div>
  )
}

/** Entree: springt vanuit klein en gedraaid op zijn plek (rozen). */
export function Pop({ delay = 0, className, children }: { delay?: number; className?: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.4, rotate: -25 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 130, damping: 14, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * Rustig zweven (lus): beweegt iets op en neer en draait een fractie. Bij prefers-reduced-motion staat het stil.
 * Los van Pop/Drift te combineren (elk een eigen laag transform).
 */
export function Float({
  amplitude = 8,
  rotate = 0,
  duration = 5,
  delay = 0,
  className,
  children,
}: {
  amplitude?: number
  rotate?: number
  duration?: number
  delay?: number
  className?: string
  children: ReactNode
}) {
  const reduced = usePrefersReducedMotion()
  if (reduced) return <div className={className}>{children}</div>
  return (
    <motion.div
      animate={{ y: [0, -amplitude, 0], rotate: [0, rotate, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
