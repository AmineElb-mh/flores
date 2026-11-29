import { motion, useTransform, type MotionValue } from 'motion/react'
import type { ReactNode } from 'react'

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
