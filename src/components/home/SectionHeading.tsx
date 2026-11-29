import { motion } from 'motion/react'
import { reveal } from '@/components/motion/reveal'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'
import { Dot } from '@/components/brand/Dot'

/** "01. Hoeveel liefde past er." — genummerde Bodoni-kop met punt (design). */
export function SectionHeading({
  number,
  children,
  id,
  size = 'xl',
  numberClassName = 'text-rose-700',
  inline = true,
  className,
}: {
  number: string
  children: ReactNode
  id?: string
  size?: 'xl' | 'lg' | 'md'
  numberClassName?: string
  /** Nummer naast de kop (sectie 01) of erboven (02, 03). */
  inline?: boolean
  className?: string
}) {
  const sizes = { xl: 'text-display-xl', lg: 'text-display-lg', md: 'text-display-md' }
  return (
    <div className={cn(inline ? 'flex flex-wrap items-baseline gap-x-5 gap-y-2' : 'flex flex-col gap-2.5', className)}>
      <span className={cn('font-display text-xl', numberClassName)}>{number}</span>
      <motion.h2 id={id} className={cn('font-display font-normal text-balance', sizes[size])} {...reveal(0.05, 24, 0.6)}>
        {children}
        <Dot />
      </motion.h2>
    </div>
  )
}
