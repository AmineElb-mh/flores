import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { FitCanvas, Placed, type Box } from '@/components/canvas/Canvas'
import { MediaFrame } from '@/components/media/MediaFrame'
import { reveal } from '@/components/motion/reveal'
import { RoseCluster } from '@/components/roses/RoseCluster'
import type { RoseTone } from '@/components/roses/roseGeometry'
import { whatsappUrl } from '@/config/site'
import { roles, type Role } from '@/data/assets'
import { formatEuro } from '@/lib/format'
import { ROSE_TIERS, type RoseCount } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import { SectionHeading } from './SectionHeading'

/**
 * Elke tegel is een staande foto (3:4) van dat aantal rozen en groeit mee met het aantal:
 * 10 is de kleinste, 150 de grootste. Verspringende hoogtes, geen strak raster.
 * Mobiel 390×770, desktop 1440×600 (designpixels). Zonder foto toont de tegel de getekende roos.
 */
const layout: Record<RoseCount, { m: Box; d: Box; colors?: RoseTone[] }> = {
  10: { m: [14, 0, 104], d: [24, 310, 120] },
  20: { m: [136, 22, 112], d: [158, 173, 140], colors: ['roze'] },
  30: { m: [262, 0, 116], d: [312, 267, 160] },
  40: { m: [14, 250, 108], d: [486, 130, 180] },
  50: { m: [136, 272, 116], d: [680, 223, 200], colors: ['roze'] },
  100: { m: [266, 250, 112], d: [894, 90, 225] },
  150: { m: [14, 500, 150], d: [1133, 160, 255] },
}

function Tier({ count, price, index }: { count: RoseCount; price: number; index: number }) {
  const { m, d, colors } = layout[count]
  const setCount = useBouquetStore((s) => s.setCount)
  const media = roles[`collectie-${count}` as Role]
  const isPhoto = !Array.isArray(media) && media.kind === 'photo'

  return (
    <Placed m={m} d={d}>
      <motion.div {...reveal(index * 0.08, 30, 0.2)}>
        <Link
          to={`/configurator?rozen=${count}`}
          onClick={() => setCount(count)}
          className="group block rounded-card"
          aria-label={`${count} rozen, vanaf ${formatEuro(price)}. Stel dit boeket samen.`}
        >
          {isPhoto ? (
            <MediaFrame
              media={media}
              sizes="(min-width: 1024px) 18vw, 32vw"
              aspect="3/4"
              className="rounded-card shadow-panel transition-transform duration-500 group-hover:-translate-y-1"
            />
          ) : (
            // Nog geen foto aangeleverd: getekende roos in een tegel met dezelfde maat als een foto
            <div className="grid aspect-[3/4] place-items-center rounded-card bg-gypsophila transition-transform duration-500 group-hover:-translate-y-1">
              <RoseCluster count={count} colors={colors} gypsophila={count >= 40} className="w-[88%]" />
            </div>
          )}
          <span className="mt-2 flex items-end justify-between gap-2 lg:mt-3">
            <span>
              <span className="block font-display text-[length:max(2rem,11cqw)] leading-none lg:text-[length:max(2.25rem,4.4cqw)]">
                {count}
              </span>
              <span className="block text-[length:max(13px,3.4cqw)] lg:text-[length:max(13px,1cqw)]">vanaf {formatEuro(price)}</span>
            </span>
            <ArrowUpRight
              className="mb-1 hidden size-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
              aria-hidden="true"
            />
          </span>
        </Link>
      </motion.div>
    </Placed>
  )
}

/** Eén scherm: kop + alle zeven aantallen. De teller staat in de sectie erna. */
export function CollectionSection() {
  return (
    <section
      id="collectie"
      aria-labelledby="collectie-title"
      className="px-page mx-auto flex h-dvh min-h-[600px] max-w-page snap-start snap-always flex-col pt-6 pb-4 lg:pt-10"
    >
      <SectionHeading id="collectie-title" size="lg">
        Hoeveel <em>liefde</em> past er
      </SectionHeading>
      <p className="mt-3 hidden max-w-md text-lead font-light lg:block">
        Van tien rozen die fluisteren tot honderdvijftig die het uitschreeuwen. Elk boeket met de hand gebonden.
      </p>

      <FitCanvas m={[390, 770]} d={[1440, 600]}>
        {ROSE_TIERS.map((t, i) => (
          <Tier key={t.count} {...t} index={i} />
        ))}
        <Placed m={[190, 530, 190]} d={[24, 30, 280]}>
          <p className="font-script text-[length:max(1.75rem,8cqw)] leading-tight text-rose-700 lg:text-[length:max(2rem,2.4cqw)]">
            nog meer?
          </p>
          <p className="mt-1 text-[length:max(14px,3.8cqw)] font-light lg:text-[length:max(14px,1.1cqw)]">
            Groter dan 150 kan altijd.{' '}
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
        </Placed>
      </FitCanvas>
    </section>
  )
}
