import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { Canvas, Placed, type Box } from '@/components/canvas/Canvas'
import { MediaFrame } from '@/components/media/MediaFrame'
import { RoseCluster } from '@/components/roses/RoseCluster'
import type { RoseTone } from '@/components/roses/roseGeometry'
import { whatsappUrl } from '@/config/site'
import { roles, type Role } from '@/data/assets'
import { formatEuro } from '@/lib/format'
import { ROSE_TIERS, type RoseCount } from '@/shared/catalog'
import { RoseCounter } from '@/components/counter/RoseCounter'
import { useBouquetStore } from '@/stores/bouquetStore'
import { SectionHeading } from './SectionHeading'

/**
 * Posities per aantal (designpixels). Zelfde idee als het design (vrij zwevende clusters,
 * nummer + "vanaf €"), uitgebreid van 4 naar alle 7 aantallen uit de prijslijst.
 */
const layout: Record<RoseCount, { m: Box; d: Box; colors?: RoseTone[] }> = {
  10: { m: [20, 0, 140], d: [40, 110, 170] },
  20: { m: [205, 50, 165], d: [300, 20, 220], colors: ['roze'] },
  30: { m: [20, 280, 185], d: [600, 150, 250] },
  40: { m: [215, 360, 160], d: [930, 40, 250] },
  50: { m: [30, 600, 165], d: [1200, 230, 200], colors: ['roze'] },
  100: { m: [205, 640, 165], d: [130, 520, 330] },
  150: { m: [20, 960, 240], d: [640, 560, 400] },
}

function Tier({ count, price }: { count: RoseCount; price: number }) {
  const { m, d, colors } = layout[count]
  const setCount = useBouquetStore((s) => s.setCount)
  const media = roles[`collectie-${count}` as Role]
  const isPhoto = !Array.isArray(media) && media.kind === 'photo'

  return (
    <Placed m={m} d={d}>
      <Link
        to={`/configurator?rozen=${count}`}
        onClick={() => setCount(count)}
        className="group block rounded-card"
        aria-label={`${count} rozen, vanaf ${formatEuro(price)}. Stel dit boeket samen.`}
      >
        {isPhoto ? (
          <MediaFrame
            media={media}
            sizes="(min-width: 1024px) 23vw, 42vw"
            aspect="3/4"
            className="rounded-card transition-transform duration-500 group-hover:-translate-y-1"
          />
        ) : (
          <RoseCluster
            count={count}
            colors={colors}
            gypsophila={count >= 40}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        <span className="mt-3 flex items-end justify-between gap-2">
          <span>
            <span className="block font-display text-numeral">{count}</span>
            <span className="block text-nav">vanaf {formatEuro(price)}</span>
          </span>
          <ArrowUpRight
            className="mb-1 size-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            aria-hidden="true"
          />
        </span>
      </Link>
    </Placed>
  )
}

export function CollectionSection() {
  return (
    <section id="collectie" aria-labelledby="collectie-title" className="px-page mx-auto max-w-page scroll-mt-6 pt-16 lg:pt-[120px]">
      <SectionHeading number="01." id="collectie-title">
        Hoeveel <em>liefde</em> past er
      </SectionHeading>
      <p className="mt-5 max-w-md text-lead font-light">
        Van tien rozen die fluisteren tot honderdvijftig die het uitschreeuwen. Elk boeket met de hand gebonden.
      </p>

      <Canvas m={[390, 1400]} d={[1440, 1100]} className="mt-10 lg:mt-6">
        {ROSE_TIERS.map((t) => (
          <Tier key={t.count} {...t} />
        ))}
        <Placed m={[20, 1300, 330]} d={[1110, 720, 290]} className="text-pill">
          <p className="font-script text-[2rem] leading-tight text-rose-700">nog meer?</p>
          <p className="mt-1 font-light">
            Groter dan 150 kan altijd.{' '}
            <a href={whatsappUrl('Hallo FLORES., ik wil graag een boeket van meer dan 150 rozen.')} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              Vraag het ons via WhatsApp
            </a>
            .
          </p>
        </Placed>
      </Canvas>

      <RoseCounter className="mt-16 lg:mt-24" />
    </section>
  )
}
