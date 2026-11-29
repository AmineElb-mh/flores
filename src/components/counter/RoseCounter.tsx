import { AnimatePresence, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { RadioGroup } from 'radix-ui'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { whatsappUrl } from '@/config/site'
import { Dot } from '@/components/brand/Dot'
import { AnimatedEuro } from '@/components/motion/AnimatedEuro'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { RoseCluster } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { formatEuro } from '@/lib/format'
import { cn } from '@/lib/utils'
import { roles, type Photo, type Role } from '@/data/assets'
import { useBouquetStore } from '@/stores/bouquetStore'
import { DELIVERY, PERSONALISATION_PRICES, ROSE_TIERS, roseTier, type RoseCount } from '@/shared/catalog'

/** Foto van het gekozen aantal in de boog: kruist over bij een ander aantal, groeit in met de scroll. */
function ArchPhoto({ photo, progress }: { photo: Photo; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [0, 1], [0.88, 1])
  const opacity = useTransform(progress, [0, 0.6], [0, 1])
  return (
    <motion.div className="absolute inset-0 overflow-hidden rounded-arch" style={{ scale, opacity }}>
      <AnimatePresence initial={false}>
        <motion.div
          key={photo.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <ResponsiveImage photo={photo} sizes="(min-width: 1024px) 40vw, 70vw" aspect="4/5" className="size-full" />
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

/**
 * Rozen-teller: kies een aantal, zie de prijs en het boeket live meegroeien.
 * Past op één scherm: de boog is hoogte-gebonden (dvh), de tekst ernaast of eronder.
 * Inspiratie (Dribbble): aantal-selector direct naast de prijs; boeket steekt buiten zijn boogkader.
 */
export function RoseCounter({ className, progress }: { className?: string; progress?: MotionValue<number> }) {
  const count = useBouquetStore((s) => s.bouquet.count)
  const colors = useBouquetStore((s) => s.bouquet.colors)
  const setCount = useBouquetStore((s) => s.setCount)
  const price = roseTier(count).price

  // Scroll-gekoppeld: het boeket groeit van 1 roos naar het gekozen aantal terwijl de sectie in beeld schuift
  const fallback = useMotionValue(1)
  const p = progress ?? fallback
  const countMV = useMotionValue(count)
  useEffect(() => countMV.set(count), [count, countMV])
  const media = roles[`collectie-${count}` as Role]
  const photo = !Array.isArray(media) && media.kind === 'photo' ? media.photo : null
  const shown = useTransform(() => Math.max(1, Math.round(1 + (countMV.get() - 1) * p.get())))

  return (
    <div className={cn('grid items-center gap-5 lg:grid-cols-12 lg:gap-0', className)}>
      <div className="relative mx-auto w-[calc(calc(30*var(--sv))*4/5)] lg:col-span-5 lg:w-[calc(min(calc(74*var(--sv)),680px)*4/5)]">
        <div className="aspect-[4/5] rounded-arch bg-blush-400/35" />
        {photo ? (
          <ArchPhoto photo={photo} progress={p} />
        ) : (
          <div className="absolute inset-x-[6%] top-[14%] lg:-inset-x-[4%]">
            <RoseCluster
              key={count}
              count={count}
              colors={colors}
              gypsophila
              progress={progress}
              className="animate-in fade-in-0 zoom-in-90 duration-500 motion-reduce:animate-none"
            />
          </div>
        )}
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-cream/85 px-4 py-0.5 font-script text-2xl whitespace-nowrap text-rose-700 lg:bottom-6 lg:text-3xl">
          <span aria-hidden="true">
            <motion.span>{shown}</motion.span> rozen
          </span>
        </span>
      </div>

      <div className="lg:col-span-6 lg:col-start-7">
        <p className="text-label tracking-label uppercase">
          Aantal rozen
        </p>
        <h3 className="mt-2 font-display text-display-md font-normal lg:mt-3">
          Kies jouw <em>aantal</em>
          <Dot />
        </h3>

        <RadioGroup.Root
          value={String(count)}
          onValueChange={(v) => setCount(Number(v) as RoseCount)}
          aria-label="Aantal rozen"
          orientation="horizontal"
          className="mt-5 grid grid-cols-12 gap-2 lg:mt-8 lg:flex lg:flex-wrap lg:gap-2.5"
        >
          {ROSE_TIERS.map((t, i) => (
            <RadioGroup.Item
              key={t.count}
              value={String(t.count)}
              aria-label={`${t.count} rozen, ${formatEuro(t.price)}`}
              className={`${i < 4 ? 'col-span-3' : 'col-span-4'} rounded-full border border-ink px-1 py-3 text-pill font-medium tracking-pill transition-[color,background-color,border-color,transform] duration-200 hover:bg-ink hover:text-cream active:scale-[0.96] data-[state=checked]:border-rose-700 data-[state=checked]:bg-rose-700 data-[state=checked]:text-white data-[state=checked]:hover:bg-rose-950 lg:min-w-[4.25rem] lg:px-5 lg:py-3.5`}
            >
              {t.count}
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>

        <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-1 lg:mt-9">
          <p className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-none">
            <span className="sr-only" aria-live="polite" aria-atomic="true">
              {count} rozen: {formatEuro(price)}
            </span>
            <AnimatedEuro cents={price} />
          </p>
          <p className="pb-1 text-nav text-ink-muted lg:pb-2">incl. gipskruid-rand</p>
        </div>
        <p className="mt-2 text-nav font-light lg:mt-3">
          Lint met tekst + {formatEuro(PERSONALISATION_PRICES.ribbon)} · Bezorging {formatEuro(DELIVERY.bezorgen.price)} ·
          Afhalen gratis
        </p>

        <p className="mt-2 text-nav font-light text-ink-muted lg:mt-3">
          Meer dan 150?{' '}
          <a
            href={whatsappUrl('Hallo FLORES., ik wil graag een boeket van meer dan 150 rozen.')}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            Vraag het ons via WhatsApp
          </a>
          .
        </p>

        <Link to={`/configurator?rozen=${count}`} className={buttonVariants({ className: 'mt-5 lg:mt-9' })}>
          Maak het persoonlijk.
        </Link>
      </div>
    </div>
  )
}
