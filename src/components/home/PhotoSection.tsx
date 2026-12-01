import { motion, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { MediaFrame } from '@/components/media/MediaFrame'
import { reveal } from '@/components/motion/reveal'
import { ReviewsCard } from './ReviewsCard'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useSectionProgress } from '@/hooks/useSectionProgress'
import { roles } from '@/data/assets'

/**
 * Asymmetrische fotomozaïek met de Google-reviews eronder, op één scherm: wisselende verhoudingen en verspringingen,
 * hoogtes volgen de schermhoogte (dvh). Geen raster van gelijke kaarten.
 */
const mosaic = [
  { ratio: 3 / 4, focus: '50% 45%', lift: '' },
  { ratio: 4 / 5, focus: '50% 50%', lift: 'mt-3 lg:mt-[calc(9*var(--sv))]' },
  { ratio: 3 / 4, focus: '50% 60%', lift: 'lg:-mt-[calc(3*var(--sv))]' },
  { ratio: 1, focus: '50% 40%', lift: 'mt-3 lg:mt-[calc(6*var(--sv))]' },
]

/** Foto die tijdens het scrollen met eigen snelheid meebeweegt (alleen transform); in rust (0,5) staat hij op zijn plek. */
function ParallaxPhoto({
  progress,
  speed,
  enabled,
  ...props
}: { progress: MotionValue<number>; speed: number; enabled: boolean } & React.ComponentProps<typeof motion.li>) {
  const y = useTransform(progress, [0, 1], [speed * 50, speed * -50])
  return <motion.li {...props} style={enabled ? { ...props.style, y } : props.style} />
}

export function PhotoSection() {
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref, ['start end', 'end start'], 0.5)
  // Mobiel: geen parallax-laag (die botste met de reveal-animatie op dezelfde `y`)
  const mobile = useMediaQuery('(max-width: 1023.98px)')
  return (
    <section
      ref={ref}
      id="fotos"
      aria-label="Foto's van FLORES."
      className="px-page mx-auto flex h-[calc(var(--app-h)-var(--header-h))] min-h-[520px] scroll-mt-[var(--header-h)] max-w-page snap-start lg:snap-always flex-col justify-center gap-3 lg:gap-6"
    >
      <p className="font-script text-script-lg text-rose-700 lg:text-center">elk boeket vertelt een verhaal</p>
      <ul className="grid grid-cols-2 items-start gap-3 lg:flex lg:gap-6">
        {roles['social-grid'].map((media, i) => (
          <ParallaxPhoto
            key={i}
            progress={progress}
            enabled={!mobile}
            speed={[0.6, -0.4, 0.9, -0.7][i] ?? 0}
            {...reveal(i * 0.1, 40, 0.2)}
            style={{ '--ar': mosaic[i]?.ratio } as React.CSSProperties}
            className={`h-[calc(18*var(--sv))] lg:h-[min(calc(40*var(--sv)),420px)] lg:min-w-0 lg:flex-[var(--ar)_1_0%] ${mosaic[i]?.lift ?? ''}`}
          >
            <MediaFrame
              media={media}
              sizes="(min-width: 1024px) 25vw, 50vw"
              focus={mosaic[i]?.focus}
              className="size-full rounded-card"
            />
          </ParallaxPhoto>
        ))}
      </ul>
      <motion.div {...reveal(0.3, 30, 0.2)} className="lg:mx-auto lg:w-full lg:max-w-[900px]">
        <ReviewsCard />
      </motion.div>
    </section>
  )
}
