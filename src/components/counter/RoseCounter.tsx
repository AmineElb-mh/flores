import { RadioGroup } from 'radix-ui'
import { Link } from 'react-router'
import { Dot } from '@/components/brand/Dot'
import { RoseCluster } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { formatEuro } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useBouquetStore } from '@/stores/bouquetStore'
import { DELIVERY, PERSONALISATION_PRICES, ROSE_TIERS, roseTier, type RoseCount } from '@/shared/catalog'

/**
 * Rozen-teller: kies een aantal, zie de prijs en het boeket live meegroeien.
 * Inspiratie (Dribbble): aantal-selector direct naast de prijs; boeket steekt buiten zijn boogkader.
 * Prijs = rozenprijs uit de prijslijst; de volledige berekening gebeurt in src/shared/pricing.ts.
 */
export function RoseCounter({ className }: { className?: string }) {
  const count = useBouquetStore((s) => s.bouquet.count)
  const colors = useBouquetStore((s) => s.bouquet.colors)
  const setCount = useBouquetStore((s) => s.setCount)
  const price = roseTier(count).price

  return (
    <div className={cn('grid items-center gap-10 lg:grid-cols-12 lg:gap-0', className)}>
      {/* Boeket in een boog (vorm uit het configurator-design) */}
      <div className="relative mx-auto w-full max-w-[420px] lg:col-span-5 lg:max-w-none">
        <div className="aspect-[4/5] rounded-arch bg-blush-400/35" />
        <div className="absolute inset-x-[6%] top-[14%] lg:-inset-x-[4%]">
          <RoseCluster
            key={count}
            count={count}
            colors={colors}
            gypsophila
            className="animate-in fade-in-0 zoom-in-90 duration-500 motion-reduce:animate-none"
          />
        </div>
        <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-script text-3xl text-rose-700">
          {count} rozen
        </span>
      </div>

      <div className="lg:col-span-6 lg:col-start-7">
        <p className="text-label tracking-label uppercase">
          <span className="font-display text-lg text-rose-700">01.</span> Aantal rozen
        </p>
        <h3 className="mt-3 font-display text-display-md font-normal">
          Kies jouw <em>aantal</em>
          <Dot />
        </h3>

        <RadioGroup.Root
          value={String(count)}
          onValueChange={(v) => setCount(Number(v) as RoseCount)}
          aria-label="Aantal rozen"
          orientation="horizontal"
          className="mt-8 flex flex-wrap gap-2.5"
        >
          {ROSE_TIERS.map((t) => (
            <RadioGroup.Item
              key={t.count}
              value={String(t.count)}
              aria-label={`${t.count} rozen, ${formatEuro(t.price)}`}
              className="min-w-[4.25rem] rounded-full border border-ink px-5 py-3.5 text-pill font-medium tracking-pill transition-colors hover:bg-ink hover:text-cream data-[state=checked]:border-rose-700 data-[state=checked]:bg-rose-700 data-[state=checked]:text-white"
            >
              {t.count}
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>

        <div className="mt-9 flex flex-wrap items-end gap-x-6 gap-y-2">
          <p aria-live="polite" aria-atomic="true" className="font-display text-[clamp(3.5rem,7vw,5.5rem)] leading-none">
            <span className="sr-only">{count} rozen: </span>
            {formatEuro(price)}
          </p>
          <p className="pb-2 text-nav text-ink-muted">incl. gipskruid-rand</p>
        </div>
        <p className="mt-3 text-nav font-light">
          Lint met tekst + {formatEuro(PERSONALISATION_PRICES.ribbon)} · Bezorging {formatEuro(DELIVERY.bezorgen.price)} ·
          Afhalen gratis
        </p>

        <Link to={`/configurator?rozen=${count}`} className={buttonVariants({ className: 'mt-9' })}>
          Maak het persoonlijk.
        </Link>
      </div>
    </div>
  )
}
