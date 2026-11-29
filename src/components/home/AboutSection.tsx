import { Clock, MapPin, Star, Truck } from 'lucide-react'
import { MediaFrame } from '@/components/media/MediaFrame'
import { Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { site } from '@/config/site'
import { roles } from '@/data/assets'
import { SectionHeading } from './SectionHeading'

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `FLORES. ${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
)}`

/** Zichtbare fragmenten uit de Google-reviews (screenshot, 29-11-2026). */
const reviews = [
  { name: 'Asena A.', text: 'Mijn man liet bij Flores een prachtig boeket maken voor onze eerste huwelijksverjaardag. Echt ontzettend mooi en uniek.' },
  { name: 'Demaistro', text: 'Absolutely beautiful roses! Vibrant red roses that look even more beautiful in person.' },
  { name: 'Achraf A.', text: 'Een absolute aanrader!' },
]

/**
 * "04. Over de winkel" — [NIEUW, niet in design] Afgeleid uit de bestaande stijl:
 * boogvorm (configurator-design), crème waas + één donkere pill (Cattleya-referentie),
 * subtiel gouden haarlijn (barokke salon).
 */
export function AboutSection() {
  return (
    <section id="over-ons" aria-labelledby="over-ons-title" className="px-page mx-auto max-w-page scroll-mt-6 py-16 lg:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-0">
        {/* Foto in een boog met gouden binnenlijn */}
        <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none">
          <div className="relative overflow-hidden rounded-arch">
            <MediaFrame
              media={roles['over-de-winkel']}
              sizes="(min-width: 1024px) 40vw, 90vw"
              aspect="3/4"
              focus="50% 60%"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cream/55 via-transparent to-transparent" />
            <div className="pointer-events-none absolute inset-3 rounded-[248px_248px_30px_30px] border border-gold/70" />
          </div>
          <Rose className="absolute -bottom-8 -left-6 w-28 lg:w-36" />
          <Rose color="roze" className="absolute -bottom-2 left-16 w-16 lg:left-24 lg:w-20" />
        </div>

        <div className="relative lg:col-span-6 lg:col-start-7">
          <SectionHeading number="04." id="over-ons-title" size="md" inline={false}>
            Een salon vol <em>rozen</em>
          </SectionHeading>
          <p className="mt-3 font-script text-script-lg text-rose-700">in het hart van Antwerpen</p>
          <p className="mt-5 max-w-lg text-lead font-light">
            Bij FLORES. bind je geen boeket, je schrijft een herinnering. Elke roos wordt met de hand gekozen en elk
            lint met zorg beschreven. Haal het af in onze winkel of laat het bezorgen, ook op het laatste moment.
          </p>

          <ul className="mt-8 grid gap-3 text-pill">
            <li className="flex items-center gap-3">
              <MapPin className="size-5 text-rose-700" aria-hidden="true" />
              {site.address.street}, {site.address.postalCode} {site.address.city}
            </li>
            <li className="flex items-center gap-3">
              <Clock className="size-5 text-rose-700" aria-hidden="true" />
              Afhalen {site.pickupHours.days.toLowerCase()}, {site.pickupHours.open}–{site.pickupHours.close}
            </li>
            <li className="flex items-center gap-3">
              <Truck className="size-5 text-rose-700" aria-hidden="true" />
              Levering tot {site.deliveryRadiusKm} km rond Antwerpen · last minute mogelijk
            </li>
          </ul>

          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ className: 'mt-9 bg-ink hover:bg-rose-950' })}>
            Plan je route.
          </a>

          {/* Reviews */}
          <figure className="mt-12 rounded-panel bg-white p-6 shadow-panel lg:-ml-24 lg:p-8">
            <figcaption className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-4xl">{site.stats.googleRating.toLocaleString('nl-BE')}</span>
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
            <ul className="mt-5 grid gap-5 md:grid-cols-2">
              {reviews.slice(0, 2).map((r) => (
                <li key={r.name}>
                  <blockquote className="font-light">“{r.text}”</blockquote>
                  <p className="mt-2 text-label tracking-label text-ink-muted uppercase">{r.name}</p>
                </li>
              ))}
            </ul>
          </figure>
        </div>
      </div>
    </section>
  )
}
