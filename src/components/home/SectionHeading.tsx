import { motion } from 'motion/react'
import { reveal } from '@/components/motion/reveal'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'
import { Dot } from '@/components/brand/Dot'

/** "Hoeveel liefde past er." — Bodoni-kop met rozenrode punt. */
export function SectionHeading({
  children,
  id,
  size = 'xl',
  className,
}: {
  children: ReactNode
  id?: string
  size?: 'xl' | 'lg' | 'md'
  className?: string
}) {
  const sizes = { xl: 'text-display-xl', lg: 'text-display-lg', md: 'text-display-md' }
  return (
    <div className={className}>
      <motion.h2 id={id} className={cn('font-display font-normal text-balance', sizes[size])} {...reveal(0.05, 24, 0.6)}>
        {children}
        <Dot />
      </motion.h2>
    </div>
  )
}
