import { motion } from 'motion/react'
import { Link } from 'react-router'
import { Float, Pop } from '@/components/motion/Drift'
import { Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'

const TITLE = ['F', 'L', 'O', 'R', 'E', 'S', '.']

/** Hero: header + hero vullen samen exact één scherm, met de titel centraal in Google Bodoni Moda. */
export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative mx-auto flex h-[calc(var(--app-h)-var(--header-h))] min-h-[min(520px,calc(var(--app-h)-var(--header-h)))] max-w-page scroll-mt-[var(--header-h)] snap-start lg:snap-always flex-col overflow-hidden"
    >
      <div className="grid w-full flex-1 place-items-center px-page">
        <div className="relative">
          {/* Eén roos tegen de rechterbovenhoek van de titel: springt in en zweeft rustig */}
          <Pop
            delay={0.9}
            className="pointer-events-none absolute -top-[22%] -right-[7%] z-20 hidden w-[clamp(2.5rem,7vw,7rem)] lg:block"
          >
            <Float amplitude={6} rotate={6} duration={5.5}>
              <Rose rotate={25} />
            </Float>
          </Pop>
          <motion.h1
            id="hero-title"
            aria-label="FLORES. — rozenboeketten op maat in Antwerpen"
            className="whitespace-nowrap text-center font-hero text-[clamp(3rem,14vw,14rem)] leading-[0.88] font-normal tracking-[-0.025em]"
          >
            {TITLE.map((letter, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="inline-block"
                initial={{ opacity: 0, y: '0.18em' }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.05 + i * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {letter}
              </motion.span>
            ))}
          </motion.h1>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="px-page relative z-30 mx-auto w-full max-w-[42rem] shrink-0 pb-[clamp(2rem,7vh,5rem)] text-center"
      >
        {/* Mobiel: de roos staat bij de belofte (op desktop zit hij bij de titel) */}
        <Pop delay={1.1} className="pointer-events-none absolute -top-5 right-[6%] w-12 lg:hidden">
          <Float amplitude={5} rotate={6} duration={5.5}>
            <Rose rotate={25} />
          </Float>
        </Pop>
        <p className="font-script text-[2rem] leading-tight text-rose-700 lg:text-script-lg">hij hield zijn belofte</p>
        <p className="mx-auto mt-2 mb-5 max-w-[460px] text-[1rem] leading-snug font-light lg:mb-7 lg:text-lead">
          Grote rozenboeketten, met naam, datum en een lint vol woorden. Bezorgd door Antwerpen.
        </p>
        <Link to="/configurator" className={buttonVariants()}>
          Stel jouw boeket samen.
        </Link>
      </motion.div>
    </section>
  )
}
