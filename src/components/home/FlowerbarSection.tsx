import { MessageCircle, PartyPopper, MapPin, Star } from 'lucide-react'
import { motion } from 'motion/react'
import { MediaFrame } from '@/components/media/MediaFrame'
import { reveal } from '@/components/motion/reveal'
import { Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { site, whatsappUrl } from '@/config/site'
import { roles } from '@/data/assets'
import { SectionHeading } from './SectionHeading'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Zichtbare fragmenten uit de Google-reviews (screenshot, 29-11-2026). */
const reviews = [
  { name: 'Asena A.', text: 'Mijn man liet bij Flores een prachtig boeket maken voor onze eerste huwelijksverjaardag. Echt ontzettend mooi en uniek.' },
  { name: 'Demaistro', text: 'Absolutely beautiful roses! Vibrant red roses that look even more beautiful in person.' },
]

/**
 * 04 — De Flowerbar (verhuur voor evenementen), op één scherm.
 * [NIEUW, niet in design] Stijl afgeleid uit het design: boogvorm, gouden haarlijn, donkere pill.
 * [TE BEVESTIGEN] tekst over hoe de flowerbar werkt.
 * Mobiel en lage schermen (< 720px hoog) tonen de reviewcitaten niet (alleen de score), zodat alles op één scherm blijft.
 */
export function FlowerbarSection() {
  return (
    <section
      id="flowerbar"
      aria-labelledby="flowerbar-title"
      className="px-page mx-auto flex h-[calc(100dvh-var(--header-h))] min-h-[520px] scroll-mt-[var(--header-h)] max-w-page snap-start snap-always items-center"
    >
      <div className="grid w-full items-center gap-4 lg:grid-cols-12 lg:gap-0">
        <motion.div {...reveal(0, 50, 0.3)} className="relative mx-auto w-[calc(calc(25*var(--sv))*3/4)] lg:col-span-5 lg:mx-0 lg:w-[calc(min(calc(78*var(--sv)),720px)*3/4)]">
          <div className="relative overflow-hidden rounded-arch">
            <MediaFrame media={roles.flowerbar} sizes="(min-width: 1024px) 40vw, 40vw" aspect="3/4" focus="50% 60%" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cream/55 via-transparent to-transparent" />
            <div className="pointer-events-none absolute inset-2 rounded-[248px_248px_30px_30px] border border-gold/70 lg:inset-3" />
          </div>
          <Rose className="absolute -bottom-5 -left-4 w-16 lg:-bottom-8 lg:-left-6 lg:w-36" />
          <Rose color="roze" rotate={40} className="absolute -bottom-1 left-10 w-10 lg:-bottom-2 lg:left-24 lg:w-20" />
        </motion.div>

        <motion.div {...reveal(0.15, 40, 0.3)} className="relative lg:col-span-6 lg:col-start-7">
          <SectionHeading id="flowerbar-title" size="md">
            De <em>Flowerbar</em>
          </SectionHeading>
          <p className="mt-1 font-script text-[1.75rem] leading-tight text-rose-700 lg:mt-3 lg:text-script-lg">rozen op jouw feest</p>
          <p className="mt-2 max-w-lg text-[1rem] leading-snug font-light lg:mt-4 lg:text-lead">
            Onze flowerbar komt naar jouw evenement: een toonbank vol verse rozen, de FLORES.-parasol en onze kegels. Je
            gasten kiezen hun rozen en nemen een boeketje mee naar huis.
          </p>

          <ul className="mt-4 grid gap-1.5 text-nav lg:mt-6 lg:gap-2.5 lg:text-pill">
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
            className={buttonVariants({ className: 'mt-5 bg-ink hover:bg-rose-950 lg:mt-7' })}
          >
            Vraag de flowerbar aan.
          </a>

          <figure className="mt-5 rounded-panel bg-white px-5 py-3.5 shadow-panel lg:mt-8 lg:-ml-24 lg:p-6">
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
            <ul className="mt-4 hidden gap-5 lg:grid lg:grid-cols-2 [@media(height<720px)]:lg:hidden">
              {reviews.map((r) => (
                <li key={r.name}>
                  <blockquote className="text-nav font-light">“{r.text}”</blockquote>
                  <p className="mt-1.5 text-label tracking-label text-ink-muted uppercase">{r.name}</p>
                </li>
              ))}
            </ul>
          </figure>
        </motion.div>
      </div>
    </section>
  )
}
