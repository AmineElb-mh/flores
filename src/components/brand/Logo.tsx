import { cn } from '@/lib/utils'
import { Dot } from './Dot'

interface LogoProps {
  /** `badge`: woordmerk in de witte cirkel (zoals in de nav). `wordmark`: alleen tekst. */
  variant?: 'badge' | 'wordmark'
  className?: string
  dotClassName?: string
}

/** "FLORES." in Bodoni Moda 700 met rozenrode punt. */
export function Logo({ variant = 'badge', className, dotClassName }: LogoProps) {
  const word = (
    <span className="font-display font-bold tracking-normal">
      FLORES
      <Dot className={dotClassName} />
    </span>
  )

  if (variant === 'wordmark') return <span className={className}>{word}</span>

  return (
    <span
      className={cn(
        'inline-flex size-16 items-center justify-center rounded-full bg-white text-[17px] text-ink shadow-logo md:size-[84px] md:text-[22px]',
        className,
      )}
    >
      {word}
    </span>
  )
}
