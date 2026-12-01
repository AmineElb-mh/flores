import { motion } from 'motion/react'
import { Link } from 'react-router'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { buttonVariants } from '@/components/ui/button'
import { photos } from '@/data/assets'
import { useMediaQuery } from '@/hooks/useMediaQuery'

const EASE = [0.22, 1, 0.36, 1] as const
const TITLE = ['F', 'L', 'O', 'R', 'E', 'S', '.']

/**
 * Hero: de sluier-foto vult het hele scherm (zoomt rustig in), met een grote witte titel en de call-to-action.
 * Mobiel gebruikt het staande beeld, desktop het liggende beeld over de volle breedte; de titel staat in beide midden in het boeket.
 * Header + hero vullen samen exact één scherm (--app-h).
 */
export function Hero() {
  const desktop = useMediaQuery('(min-width: 1024px)')
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative h-[calc(var(--app-h)-var(--header-h))] min-h-[min(520px,calc(var(--app-h)-var(--header-h)))] scroll-mt-[var(--header-h)] snap-start overflow-hidden bg-ink text-white lg:snap-always"
    >
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.6, ease: EASE }}
      >
        {/* Desktop: het liggende beeld over de volle breedte; mobiel: het staande beeld */}
        <ResponsiveImage
          photo={photos[desktop ? 'hero-sluier-breed' : 'hero-sluier']}
          sizes="100vw"
          aspect="auto"
          focus="50% 40%"
          priority
          className="size-full"
        />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/35 lg:from-black/75 lg:via-black/25 lg:to-black/15" />

      <div className="px-page relative z-10 mx-auto flex h-full max-w-page flex-col items-center justify-end pb-[clamp(2.5rem,calc(11*var(--sv)),7rem)] text-center lg:justify-center lg:pb-0">
        <motion.h1
          id="hero-title"
          aria-label="FLORES. — rozenboeketten op maat in Antwerpen"
          className="font-hero text-[clamp(3rem,19vw,17rem)] leading-[0.88] lg:translate-y-[4rem] lg:text-[min(8vw,8rem)] font-normal tracking-[-0.025em] whitespace-nowrap text-white"
        >
          {TITLE.map((letter, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="inline-block"
              initial={{ opacity: 0, y: '0.18em' }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 + i * 0.07, ease: EASE }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
          className="mt-[calc(1.5*var(--sv))] lg:absolute lg:inset-x-0 lg:top-[calc(50%+9.5rem)] lg:mt-0"
        >
          <p className="font-script text-[2rem] leading-tight text-blush-500 lg:text-script-lg">hij hield zijn belofte</p>
          <p className="mx-auto mt-2 max-w-[460px] text-[1rem] leading-snug font-light text-white/90 lg:text-lead">
            Grote rozenboeketten, met naam, datum en een lint vol woorden. Bezorgd door Antwerpen.
          </p>
          <Link to="/configurator" className={`${buttonVariants({ variant: 'cream' })} mt-5 lg:mt-7`}>
            Stel jouw boeket samen.
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
