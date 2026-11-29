import { cn } from '@/lib/utils'

interface LogoProps {
  /** `badge`: woordmerk in de witte cirkel (zoals in de nav). `wordmark`: alleen tekst. */
  variant?: 'badge' | 'wordmark'
  className?: string
}

/**
 * "FLORES" in Bodoni Moda 700, zonder punt (op verzoek van de klant).
 * In de cirkel schaalt de letter mee met de cirkel (cqw): het woord is 79% van de breedte,
 * zodat het ook bij de ronding netjes binnen de cirkel blijft.
 */
export function Logo({ variant = 'badge', className }: LogoProps) {
  if (variant === 'wordmark') {
    return <span className={cn('font-display font-bold tracking-normal', className)}>FLORES</span>
  }

  return (
    <span
      className={cn(
        'inline-flex size-[52px] items-center justify-center rounded-full bg-white text-ink shadow-logo [container-type:inline-size] md:size-[64px]',
        className,
      )}
    >
      <span className="font-display text-[length:21cqw] leading-none font-bold tracking-normal whitespace-nowrap">FLORES</span>
    </span>
  )
}
