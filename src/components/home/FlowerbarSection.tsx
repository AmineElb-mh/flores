import { Clock, MapPin, MessageCircle, PartyPopper, Star, Truck } from 'lucide-react'
import { MediaFrame } from '@/components/media/MediaFrame'
import { Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { site, whatsappUrl } from '@/config/site'
import { roles } from '@/data/assets'
import { SectionHeading } from './SectionHeading'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `FLORES. ${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
)}`

/** Zichtbare fragmenten uit de Google-reviews (screenshot, 29-11-2026). */
const reviews = [
  { name: 'Asena A.', text: 'Mijn man liet bij Flores een prachtig boeket maken voor onze eerste huwelijksverjaardag. Echt ontzettend mooi en uniek.' },
  { name: 'Demaistro', text: 'Absolutely beautiful roses! Vibrant red roses that look even more beautiful in person.' },
]

/**
 * "04. De Flowerbar" — [NIEUW, niet in design] hun flowerbar is te huur voor evenementen.
 * Stijl afgeleid uit het bestaande design: boogvorm (configurator), crème waas + één donkere
 * pill (Cattleya-referentie), subtiel gouden haarlijn (barokke zaal).
 * [TE BEVESTIGEN] tekst over hoe de flowerbar werkt.
 */
export function FlowerbarSection() {
  return (
    <section id="flowerbar" aria-labelledby="flowerbar-title" className="px-page mx-auto max-w-page scroll-mt-6 py-16 lg:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-0">
        {/* Foto in een boog met gouden binnenlijn */}
        <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none">
          <div className="relative overflow-hidden rounded-arch">
            <MediaFrame media={roles.flowerbar} sizes="(min-width: 1024px) 40vw, 90vw" aspect="3/4" focus="50% 60%" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cream/55 via-transparent to-transparent" />
            <div className="pointer-events-none absolute inset-3 rounded-[248px_248px_30px_30px] border border-gold/70" />
          </div>
          <Rose className="absolute -bottom-8 -left-6 w-28 lg:w-36" />
          <Rose color="roze" rotate={40} className="absolute -bottom-2 left-16 w-16 lg:left-24 lg:w-20" />
        </div>

        <div className="relative lg:col-span-6 lg:col-start-7">
          <SectionHeading number="04." id="flowerbar-title" size="md" inline={false}>
            De <em>Flowerbar</em>
          </SectionHeading>
          <p className="mt-3 font-script text-script-lg text-rose-700">rozen op jouw feest</p>
          <p className="mt-5 max-w-lg text-lead font-light">
            Onze flowerbar komt naar jouw evenement: een toonbank vol verse rozen, de FLORES.-parasol en onze kegels.
            Je gasten kiezen hun rozen en nemen een boeketje mee naar huis.
          </p>

          <ul className="mt-8 grid gap-3 text-pill">
            <li className="flex items-center gap-3">
              <PartyPopper className="size-5 shrink-0 text-rose-700" aria-hidden="true" />
              Bruiloft, verloving, babyshower of bedrijfsevent
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="size-5 shrink-0 text-rose-700" aria-hidden="true" />
              Op jouw locatie, in en rond Antwerpen
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle className="size-5 shrink-0 text-rose-700" aria-hidden="true" />
              Prijs op aanvraag, afgestemd op jouw feest
            </li>
          </ul>

          <a
            href={whatsappUrl('Hallo FLORES., ik wil graag de flowerbar huren voor een evenement. Datum: … Locatie: … Aantal gasten: …')}
            {...ext}
            className={buttonVariants({ className: 'mt-9 bg-ink hover:bg-rose-950' })}
          >
            Vraag de flowerbar aan.
          </a>

          {/* Winkel + reviews */}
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
              {reviews.map((r) => (
                <li key={r.name}>
                  <blockquote className="font-light">“{r.text}”</blockquote>
                  <p className="mt-2 text-label tracking-label text-ink-muted uppercase">{r.name}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-2 border-t border-line pt-5 text-nav sm:grid-cols-3">
              <a href={mapsUrl} {...ext} className="flex items-center gap-2 hover:underline">
                <MapPin className="size-4 shrink-0 text-rose-700" aria-hidden="true" />
                {site.address.street}
              </a>
              <span className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-rose-700" aria-hidden="true" />
                Afhalen {site.pickupHours.open}–{site.pickupHours.close}
              </span>
              <span className="flex items-center gap-2">
                <Truck className="size-4 shrink-0 text-rose-700" aria-hidden="true" />
                Levering tot {site.deliveryRadiusKm} km
              </span>
            </div>
          </figure>
        </div>
      </div>
    </section>
  )
}
