import { Seo } from '@/components/Seo'
import { ResponsiveImage } from '@/components/media/ResponsiveImage'
import { buttonVariants } from '@/components/ui/button'
import { roles } from '@/data/assets'
import { Link } from 'react-router'

/** Fase 1: schil. De volledige homepage volgens het design volgt in fase 2. */
export default function HomePage() {
  const hero = roles.hero
  return (
    <>
      <Seo path="/" />
      <section className="px-page mx-auto max-w-page pb-20">
        <h1 className="font-display text-hero font-bold whitespace-nowrap -ml-[0.04em]">
          FLORES<span className="text-rose-700">.</span>
        </h1>
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <p className="font-script text-script-lg text-rose-700">hij hield zijn belofte</p>
            <p className="mt-2 mb-7 max-w-md text-lead font-light">
              Grote rozenboeketten, met naam, datum en een lint vol woorden. Bezorgd door Antwerpen.
            </p>
            <Link to="/configurator" className={buttonVariants()}>
              Stel jouw boeket samen.
            </Link>
          </div>
          {hero.kind === 'photo' && (
            <ResponsiveImage
              photo={hero.photo}
              sizes="(min-width: 768px) 45vw, 90vw"
              aspect="3/4"
              priority
              className="rounded-card"
            />
          )}
        </div>
        <div id="collectie" className="scroll-mt-6" />
        <div id="momenten" className="scroll-mt-6" />
      </section>
    </>
  )
}
