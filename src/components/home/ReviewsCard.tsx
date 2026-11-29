import { Star } from 'lucide-react'
import { site } from '@/config/site'
import { cn } from '@/lib/utils'

/** Zichtbare fragmenten uit de Google-reviews (screenshot, 29-11-2026). */
const reviews = [
  { name: 'Asena A.', text: 'Mijn man liet bij Flores een prachtig boeket maken voor onze eerste huwelijksverjaardag. Echt ontzettend mooi en uniek.' },
  { name: 'Demaistro', text: 'Absolutely beautiful roses! Vibrant red roses that look even more beautiful in person.' },
]

/** Google-score met citaten. Mobiel: score + één citaat, zodat alles op één scherm blijft. */
export function ReviewsCard({ className }: { className?: string }) {
  return (
    <figure className={cn('rounded-panel bg-white px-5 py-3.5 shadow-panel lg:p-6', className)}>
      <figcaption className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-display text-3xl lg:text-4xl">{site.stats.googleRating.toLocaleString('nl-BE')}</span>
        <span className="flex text-gold" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className="size-4 fill-current" />
          ))}
        </span>
        <span className="text-nav text-ink-muted">
          <span className="sr-only">{site.stats.googleRating} op 5 sterren, </span>
          {site.stats.googleReviewCount} Google-reviews
        </span>
      </figcaption>
      <ul className="mt-3 grid gap-5 lg:mt-4 lg:grid-cols-2">
        {reviews.map((r, i) => (
          <li key={r.name} className={cn(i > 0 && 'hidden lg:block [@media(height<740px)]:lg:hidden', 'min-w-0')}>
            <blockquote className="line-clamp-3 text-nav leading-snug font-light lg:line-clamp-none">“{r.text}”</blockquote>
            <p className="mt-1.5 text-label tracking-label text-ink-muted uppercase">{r.name}</p>
          </li>
        ))}
      </ul>
    </figure>
  )
}
