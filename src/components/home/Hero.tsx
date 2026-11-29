import { motion, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { FitCanvas, Placed } from '@/components/canvas/Canvas'
import { MediaFrame } from '@/components/media/MediaFrame'
import { Drift, Pop } from '@/components/motion/Drift'
import { Gypsophila, Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { roles } from '@/data/assets'
import { useSectionProgress } from '@/hooks/useSectionProgress'

/**
 * Hero: header + hero vullen samen exact één scherm (100dvh).
 * Reusachtige "FLORES." die volledig in beeld staat (3,92 em breed → 24cqw = 94% van het canvas),
 * met de echte foto en SVG-rozen.
 * De kop schaalt in cqw mee met de compositie, dus ook op lage of brede schermen blijft alles in beeld.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  // 0 → 1 terwijl de hero uit beeld scrolt: elke laag beweegt met een eigen snelheid (parallax)
  const progress = useSectionProgress(ref, ['start start', 'end start'])
  const titleY = useTransform(progress, [0, 1], [0, 70])
  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative mx-auto flex h-[calc(100dvh-var(--header-h))] min-h-[520px] max-w-page flex-col overflow-hidden"
    >
      <FitCanvas m={[390, 560]} d={[1440, 760]} className="overflow-hidden">
        <motion.h1
          style={{ y: titleY }}
          id="hero-title"
          className="absolute inset-x-0 top-[2%] text-center font-display text-[length:24cqw] leading-[0.8] font-bold tracking-[-0.04em] whitespace-nowrap lg:top-[5%]"
        >
          FLORES<span className="text-rose-700">.</span>
          <span className="sr-only"> — rozenboeketten op maat in Antwerpen</span>
        </motion.h1>

        <Placed m={[60, 310, 150]} d={[620, 440, 260]}>
          <Drift progress={progress} distance={-40}>
            <Gypsophila />
          </Drift>
        </Placed>
        <Placed m={[300, 105, 95]} d={[1030, 470, 200]}>
          <Drift progress={progress} distance={-60}>
            <Gypsophila />
          </Drift>
        </Placed>

        <Placed m={[115, 115, 255]} d={[730, 110, 410]} className="z-10">
          {/* De foto zelf animeert niet in (LCP), alleen de parallax bij het scrollen */}
          <Drift progress={progress} distance={-50}>
            <MediaFrame
              media={roles.hero}
              sizes="(min-width: 1024px) 29vw, 66vw"
              aspect="3/4"
              priority
              focus="60% 40%"
              className="rounded-card shadow-float"
            />
          </Drift>
        </Placed>

        <Placed m={[70, 360, 110]} d={[640, 500, 200]} className="z-20">
          <Drift progress={progress} distance={-120}>
            <Pop delay={0.15}>
              <Rose />
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[30, 440, 72]} d={[810, 590, 150]} className="z-20">
          <Drift progress={progress} distance={-170}>
            <Pop delay={0.3}>
              <Rose color="roze" rotate={40} />
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[322, 122, 58]} d={[1190, 360, 150]} className="z-20">
          <Drift progress={progress} distance={-90}>
            <Pop delay={0.45}>
              <Rose color="roze" rotate={80} />
            </Pop>
          </Drift>
        </Placed>
        <Placed d={[1290, 520, 120]} className="z-20">
          <Drift progress={progress} distance={-140}>
            <Pop delay={0.55}>
              <Rose rotate={120} />
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[310, 380, 80]} d={[1050, 540, 210]} className="z-20">
          <Drift progress={progress} distance={-100}>
            <Pop delay={0.65}>
              <Rose rotate={200} />
            </Pop>
          </Drift>
        </Placed>
      </FitCanvas>

      {/* Mobiel: onder de compositie. Desktop: linksonder over het canvas. */}
      <div className="px-page relative z-30 shrink-0 pb-5 lg:absolute lg:bottom-[7%] lg:left-0 lg:max-w-[540px] lg:pb-0">
        <p className="font-script text-[2rem] leading-tight text-rose-700 lg:text-script-lg">hij hield zijn belofte</p>
        <p className="mt-1 mb-5 max-w-[460px] text-[1rem] leading-snug font-light lg:mb-7 lg:text-lead">
          Grote rozenboeketten, met naam, datum en een lint vol woorden. Bezorgd door Antwerpen.
        </p>
        <Link to="/configurator" className={buttonVariants()}>
          Stel jouw boeket samen.
        </Link>
      </div>
    </section>
  )
}
