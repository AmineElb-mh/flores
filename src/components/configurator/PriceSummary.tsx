import { Dot } from '@/components/brand/Dot'
import { AnimatedEuro } from '@/components/motion/AnimatedEuro'
import { Button } from '@/components/ui/button'
import { formatEuro } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Quote } from '@/shared/pricing'

/** Prijskaart uit het design: regels, totaal in Bodoni, CTA en betaalmethodes. */
export function PriceSummary({
  quote,
  onSubmit,
  submitLabel = 'In winkelwagen.',
  compact = false,
  className,
}: {
  quote: Quote
  onSubmit?: () => void
  submitLabel?: string
  /** Kleinere regels en marges, voor een vast kader op één scherm. */
  compact?: boolean
  className?: string
}) {
  return (
    <section aria-label="Prijsoverzicht" className={cn('rounded-card bg-white shadow-float', compact ? 'p-5' : 'p-6 lg:p-[34px]', className)}>
      <ul className={compact ? 'text-nav' : 'text-[15px]'}>
        {quote.lines.map((l) => (
          <li key={l.id} className={cn('flex justify-between gap-4', compact ? 'py-0.5' : 'py-1.5')}>
            <span>
              {l.label}
              {l.qty && l.qty > 1 ? ` × ${l.qty}` : ''}
            </span>
            <span className={l.amount === 0 ? 'text-ink-muted' : undefined}>{l.amount === 0 ? (l.id.startsWith('levering') ? 'gratis' : 'inbegrepen') : formatEuro(l.amount)}</span>
          </li>
        ))}
      </ul>
      <div className={cn('flex items-baseline justify-between border-t border-line', compact ? 'mt-2 pt-3' : 'mt-3 pt-4')}>
        <span className={cn('font-display', compact ? 'text-2xl' : 'text-3xl')}>
          Totaal
          <Dot />
        </span>
        <span className={cn('font-display leading-none', compact ? 'text-[32px]' : 'text-[40px]')}>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            Totaal {formatEuro(quote.total)}
          </span>
          <span data-testid="total">
            <AnimatedEuro cents={quote.total} />
          </span>
        </span>
      </div>
      {onSubmit && (
        <Button onClick={onSubmit} className={cn('w-full', compact ? 'mt-3 py-3' : 'mt-5')}>
          {submitLabel}
        </Button>
      )}
      <p className={cn('text-center text-label text-ink-muted', compact ? 'mt-2' : 'mt-3.5')}>Bancontact · iDEAL · Creditcard · Apple Pay</p>
    </section>
  )
}
