import { Link } from 'react-router'
import { Canvas, Placed } from '@/components/canvas/Canvas'
import { MediaFrame } from '@/components/media/MediaFrame'
import { Gypsophila, Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { roles } from '@/data/assets'

/**
 * Hero volgens het design: reusachtige afgesneden "FLORES." met een rozencluster erover.
 * [AFWIJKING, gemeld] Op de plek van de cluster staat nu de echte foto (rol `hero`),
 * omkaderd door CSS-rozen en gipskruid uit het design.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative mx-auto max-w-page overflow-hidden">
      <Canvas m={[390, 560]} d={[1440, 760]}>
        <h1
          id="hero-title"
          className="absolute top-[1%] -left-[1%] font-display text-hero font-bold whitespace-nowrap lg:top-[4%] lg:-left-[2%]"
        >
          FLORES<span className="text-rose-700">.</span>
          <span className="sr-only"> — rozenboeketten op maat in Antwerpen</span>
        </h1>

        {/* Gipskruid achter de foto */}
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

        {/* Rozen die over de foto vallen */}
        <Placed m={[70, 360, 110]} d={[640, 500, 200]} className="z-20">
          <Rose />
        </Placed>
        <Placed m={[30, 440, 72]} d={[810, 590, 150]} className="z-20">
          <Rose color="roze" />
        </Placed>
        <Placed m={[320, 80, 64]} d={[1060, 70, 170]} className="z-20">
          <Rose color="roze" />
        </Placed>
        <Placed d={[1170, 210, 150]} className="z-20">
          <Rose />
        </Placed>
        <Placed m={[310, 380, 80]} d={[1050, 540, 210]} className="z-20">
          <Rose />
        </Placed>
      </Canvas>

      {/* Tekst: mobiel onder de compositie, desktop linksonder over het canvas */}
      <div className="px-page relative z-30 -mt-4 pb-14 lg:absolute lg:bottom-[7%] lg:left-0 lg:mt-0 lg:max-w-[540px] lg:pb-0">
        <p className="font-script text-script-lg text-rose-700">hij hield zijn belofte</p>
        <p className="mt-1.5 mb-7 max-w-[460px] text-lead font-light">
          Grote rozenboeketten, met naam, datum en een lint vol woorden. Bezorgd door Antwerpen.
        </p>
        <Link to="/configurator" className={buttonVariants()}>
          Stel jouw boeket samen.
        </Link>
      </div>
    </section>
  )
}
