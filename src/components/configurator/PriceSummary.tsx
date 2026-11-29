import { Dot } from '@/components/brand/Dot'
import { Button } from '@/components/ui/button'
import { formatEuro } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Quote } from '@/shared/pricing'

/** Prijskaart uit het design: regels, totaal in Bodoni, CTA en betaalmethodes. */
export function PriceSummary({
  quote,
  onSubmit,
  submitLabel = 'In winkelwagen.',
  className,
}: {
  quote: Quote
  onSubmit?: () => void
  submitLabel?: string
  className?: string
}) {
  return (
    <section aria-label="Prijsoverzicht" className={cn('rounded-card bg-white p-6 shadow-float lg:p-[34px]', className)}>
      <ul className="text-[15px]">
        {quote.lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-4 py-1.5">
            <span>
              {l.label}
              {l.qty && l.qty > 1 ? ` × ${l.qty}` : ''}
            </span>
            <span className={l.amount === 0 ? 'text-ink-muted' : undefined}>{l.amount === 0 ? 'inbegrepen' : formatEuro(l.amount)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-baseline justify-between border-t border-line pt-4">
        <span className="font-display text-3xl">
          Totaal
          <Dot />
        </span>
        <span className="font-display text-[40px] leading-none" aria-live="polite">
          {formatEuro(quote.total)}
        </span>
      </div>
      {onSubmit && (
        <Button onClick={onSubmit} className="mt-5 w-full">
          {submitLabel}
        </Button>
      )}
      <p className="mt-3.5 text-center text-label text-ink-muted">Bancontact · iDEAL · Creditcard · Apple Pay</p>
    </section>
  )
}
