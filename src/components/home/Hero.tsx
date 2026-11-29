import { Link } from 'react-router'
import { FitCanvas, Placed } from '@/components/canvas/Canvas'
import { MediaFrame } from '@/components/media/MediaFrame'
import { Gypsophila, Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { roles } from '@/data/assets'

/**
 * Hero: header + hero vullen samen exact één scherm (100dvh).
 * Reusachtige afgesneden "FLORES." (design) met de echte foto en SVG-rozen.
 * De kop schaalt in cqw mee met de compositie, dus ook op lage of brede schermen blijft alles in beeld.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative mx-auto flex h-[calc(100dvh-var(--header-h))] min-h-[520px] max-w-page flex-col overflow-hidden"
    >
      <FitCanvas m={[390, 560]} d={[1440, 760]} className="overflow-hidden">
        <h1
          id="hero-title"
          className="absolute top-[1%] -left-[1%] font-display text-[length:31cqw] leading-[0.8] font-bold tracking-[-0.04em] whitespace-nowrap lg:top-[4%] lg:-left-[2%] lg:text-[length:29.9cqw]"
        >
          FLORES<span className="text-rose-700">.</span>
          <span className="sr-only"> — rozenboeketten op maat in Antwerpen</span>
        </h1>

        <Placed m={[60, 310, 150]} d={[620, 440, 260]}>
          <Gypsophila />
        </Placed>
        <Placed m={[300, 105, 95]} d={[1030, 470, 200]}>
          <Gypsophila />
        </Placed>

        <Placed m={[115, 115, 255]} d={[730, 110, 410]} className="z-10">
          <MediaFrame
            media={roles.hero}
            sizes="(min-width: 1024px) 29vw, 66vw"
            aspect="3/4"
            priority
            focus="60% 40%"
            className="rounded-card shadow-float"
          />
        </Placed>

        <Placed m={[70, 360, 110]} d={[640, 500, 200]} className="z-20">
          <Rose />
        </Placed>
        <Placed m={[30, 440, 72]} d={[810, 590, 150]} className="z-20">
          <Rose color="roze" rotate={40} />
        </Placed>
        <Placed m={[320, 80, 64]} d={[1060, 70, 170]} className="z-20">
          <Rose color="roze" rotate={80} />
        </Placed>
        <Placed d={[1170, 210, 150]} className="z-20">
          <Rose rotate={120} />
        </Placed>
        <Placed m={[310, 380, 80]} d={[1050, 540, 210]} className="z-20">
          <Rose rotate={200} />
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
