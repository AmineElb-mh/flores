import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Dot } from '@/components/brand/Dot'
import { AnimatedEuro } from '@/components/motion/AnimatedEuro'
import { Button } from '@/components/ui/button'
import { formatEuro } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Quote } from '@/shared/pricing'

/** Lijst die scrolt als hij te lang wordt: met een zichtbare scrollbalk, een vervaging onderaan en een hint zolang er nog meer onder staat. */
function ScrollList({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 4)
    check()
    el.addEventListener('scroll', check, { passive: true })
    // Hoogte van de lijst of de inhoud verandert (extra's erbij of eraf)
    const ro = new ResizeObserver(check)
    ro.observe(el)
    const mo = new MutationObserver(() => {
      check()
      for (const child of Array.from(el.children)) ro.observe(child)
    })
    mo.observe(el, { childList: true })
    for (const child of Array.from(el.children)) ro.observe(child)
    return () => {
      el.removeEventListener('scroll', check)
      ro.disconnect()
      mo.disconnect()
    }
  }, [])
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <ul
        ref={ref}
        tabIndex={0}
        aria-label="Prijsregels (scrollbaar)"
        className={cn(
          'min-h-0 flex-1 overflow-y-auto overscroll-contain pr-2 [scrollbar-color:var(--color-ink-muted)_transparent] [scrollbar-width:thin]',
          className,
        )}
      >
        {children}
      </ul>
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 flex h-10 items-end justify-center bg-gradient-to-t from-white via-white/90 to-transparent transition-opacity duration-200',
          more ? 'opacity-100' : 'opacity-0',
        )}
      >
        <span className="flex items-center gap-1 text-label text-ink-muted">
          <ChevronDown className="size-3.5 animate-bounce motion-reduce:animate-none" /> Scroll
        </span>
      </div>
    </div>
  )
}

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
  /** Kleinere regels en marges, voor een vast kader op één scherm (de regels scrollen dan). */
  compact?: boolean
  className?: string
}) {
  const items = quote.lines.map((l) => (
    <li key={l.id} className={cn('flex justify-between gap-4', compact ? 'py-0.5' : 'py-1.5')}>
      <span>
        {l.label}
        {l.qty && l.qty > 1 ? ` × ${l.qty}` : ''}
      </span>
      <span className={l.amount === 0 ? 'text-ink-muted' : undefined}>
        {l.amount === 0 ? (l.id.startsWith('levering') ? 'gratis' : 'inbegrepen') : formatEuro(l.amount)}
      </span>
    </li>
  ))
  return (
    <section aria-label="Prijsoverzicht" className={cn('rounded-card bg-white shadow-float', compact ? 'flex flex-col p-5' : 'p-6 lg:p-[34px]', className)}>
      {compact ? <ScrollList className="text-nav">{items}</ScrollList> : <ul className="text-[15px]">{items}</ul>}
      <div className={cn('flex shrink-0 items-baseline justify-between border-t border-line', compact ? 'mt-2 pt-3' : 'mt-3 pt-4')}>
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
        <Button onClick={onSubmit} className={cn('w-full shrink-0', compact ? 'mt-3 py-3' : 'mt-5')}>
          {submitLabel}
        </Button>
      )}
      <p className={cn('shrink-0 text-center text-label text-ink-muted', compact ? 'mt-2' : 'mt-3.5')}>Bancontact · iDEAL · Creditcard · Apple Pay</p>
    </section>
  )
}
