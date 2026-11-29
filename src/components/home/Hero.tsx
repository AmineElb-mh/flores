import { motion, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { FitCanvas, Placed } from '@/components/canvas/Canvas'
import { MediaFrame } from '@/components/media/MediaFrame'
import { Drift, Float, Pop } from '@/components/motion/Drift'
import { Gypsophila, Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { roles } from '@/data/assets'
import { useSectionProgress } from '@/hooks/useSectionProgress'

const TITLE = ['F', 'L', 'O', 'R', 'E', 'S', '.']

/**
 * Hero: header + hero vullen samen exact één scherm.
 * Reusachtige "FLORES." die volledig in beeld staat (3,92 em breed → 25cqw = 98% van het canvas), met de echte
 * foto en SVG-rozen. Mobiel: foto in het midden met rozen symmetrisch rond de hoeken; desktop: het designcanvas.
 * Beweging: de letters komen één voor één omhoog, de rozen springen in en blijven rustig zweven, het gipskruid
 * drijft, en bij het scrollen beweegt elke laag met een eigen snelheid (parallax). Reduced motion: alles statisch.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  // 0 → 1 terwijl de hero uit beeld scrolt
  const progress = useSectionProgress(ref, ['start start', 'end start'])
  const titleY = useTransform(progress, [0, 1], [0, 70])

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative mx-auto flex h-[calc(100dvh-var(--header-h))] min-h-[520px] max-w-page scroll-mt-[var(--header-h)] snap-start snap-always flex-col overflow-hidden"
    >
      <FitCanvas m={[390, 540]} d={[1440, 760]} className="overflow-hidden">
        <motion.h1
          style={{ y: titleY }}
          id="hero-title"
          aria-label="FLORES. — rozenboeketten op maat in Antwerpen"
          className="absolute inset-x-0 top-[2%] pr-[2cqw] text-center font-display text-[length:25cqw] leading-[0.8] font-bold tracking-[-0.04em] whitespace-nowrap lg:top-[5%] lg:pr-[3.5cqw]"
        >
          {TITLE.map((letter, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className={letter === '.' ? 'inline-block text-rose-700' : 'inline-block'}
              initial={{ opacity: 0, y: '0.3em' }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.h1>

        {/* Gipskruid-wolken achter de foto: drijven langzaam */}
        <Placed m={[8, 285, 170]} d={[660, 450, 240]}>
          <Drift progress={progress} distance={-40}>
            <Float amplitude={6} rotate={4} duration={9}>
              <Gypsophila />
            </Float>
          </Drift>
        </Placed>
        <Placed m={[240, 70, 150]} d={[1000, 470, 190]}>
          <Drift progress={progress} distance={-60}>
            <Float amplitude={8} rotate={-5} duration={11} delay={1}>
              <Gypsophila />
            </Float>
          </Drift>
        </Placed>

        {/* Foto: mobiel gecentreerd en groter, desktop volgens het design. Zweeft een fractie. */}
        <Placed m={[65, 118, 260]} d={[775, 165, 330]} className="z-10">
          {/* De foto animeert niet in (LCP); alleen zachte beweging en parallax */}
          <Drift progress={progress} distance={-50}>
            <Float amplitude={5} duration={7}>
              <MediaFrame
                media={roles.hero}
                sizes="(min-width: 1024px) 24vw, 70vw"
                aspect="3/4"
                priority
                focus="60% 40%"
                className="rounded-card shadow-float"
              />
            </Float>
          </Drift>
        </Placed>

        {/* Rozen: mobiel symmetrisch rond de fotohoeken */}
        <Placed m={[12, 386, 122]} d={[690, 520, 190]} className="z-20">
          <Drift progress={progress} distance={-120}>
            <Pop delay={0.5}>
              <Float amplitude={9} rotate={6} duration={5.2}>
                <Rose />
              </Float>
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[262, 404, 100]} d={[1010, 540, 195]} className="z-20">
          <Drift progress={progress} distance={-100}>
            <Pop delay={0.65}>
              <Float amplitude={8} rotate={-6} duration={6} delay={0.4}>
                <Rose rotate={200} />
              </Float>
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[18, 100, 74]} d={[870, 600, 140]} className="z-20">
          <Drift progress={progress} distance={-170}>
            <Pop delay={0.8}>
              <Float amplitude={7} rotate={8} duration={4.6} delay={0.8}>
                <Rose color="roze" rotate={40} />
              </Float>
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[312, 232, 66]} d={[1135, 330, 140]} className="z-20">
          <Drift progress={progress} distance={-90}>
            <Pop delay={0.95}>
              <Float amplitude={6} rotate={-8} duration={5.6} delay={1.1}>
                <Rose color="roze" rotate={80} />
              </Float>
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[286, 108, 50]} d={[1235, 500, 110]} className="z-20">
          <Drift progress={progress} distance={-140}>
            <Pop delay={1.1}>
              <Float amplitude={5} rotate={10} duration={4.2} delay={0.2}>
                <Rose rotate={120} />
              </Float>
            </Pop>
          </Drift>
        </Placed>
        <Placed m={[160, 440, 68]} className="z-20">
          <Drift progress={progress} distance={-80}>
            <Pop delay={1.25}>
              <Float amplitude={7} rotate={-7} duration={5} delay={0.6}>
                <Rose color="roze" rotate={160} />
              </Float>
            </Pop>
          </Drift>
        </Placed>
      </FitCanvas>

      {/* Mobiel: onder de compositie. Desktop: linksonder over het canvas. */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="px-page relative z-30 shrink-0 pb-5 lg:absolute lg:bottom-[7%] lg:left-0 lg:max-w-[540px] lg:pb-0"
      >
        <p className="font-script text-[2rem] leading-tight text-rose-700 lg:text-script-lg">hij hield zijn belofte</p>
        <p className="mt-1 mb-5 max-w-[460px] text-[1rem] leading-snug font-light lg:mb-7 lg:text-lead">
          Grote rozenboeketten, met naam, datum en een lint vol woorden. Bezorgd door Antwerpen.
        </p>
        <Link to="/configurator" className={buttonVariants()}>
          Stel jouw boeket samen.
        </Link>
      </motion.div>
    </section>
  )
}
