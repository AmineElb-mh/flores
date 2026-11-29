import { Link } from 'react-router'
import { MediaFrame } from '@/components/media/MediaFrame'
import { Rose } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { roles } from '@/data/assets'
import { SectionHeading } from './SectionHeading'

const moments = [
  { id: 'aanzoek', label: 'Aanzoek', line: 'Eén vraag. Honderd rozen. Eén antwoord.', role: roles['moment-aanzoek'] },
  { id: 'bruiloft', label: 'Bruiloft', line: 'Voor de dag waarop alles begint.', role: roles['moment-bruiloft'] },
  { id: 'geboorte', label: 'Geboorte', line: 'Welkom, kleine wereld.', role: roles['moment-geboorte'] },
  { id: 'verjaardag', label: 'Verjaardag', line: 'Nog een jaar om van te houden.', role: roles['moment-verjaardag'] },
  { id: 'gewoon-omdat', label: 'Gewoon omdat', line: 'Liefde heeft geen reden nodig.', role: roles['moment-gewoon-omdat'] },
] as const

/** "02. Voor elk moment." — terracotta blok (radius 40px) uit het design, pills als tabs. */
export function MomentsSection() {
  return (
    <section id="momenten" aria-labelledby="momenten-title" className="mx-auto max-w-page scroll-mt-6 px-3 py-10 lg:px-14 lg:py-[60px]">
      <TabsPrimitive.Root
        defaultValue="gewoon-omdat"
        className="relative block rounded-section bg-terracotta px-6 pt-14 pb-10 lg:min-h-[560px] lg:px-16 lg:py-[90px]"
      >
        <div className="relative z-10 lg:max-w-[52%]">
          <SectionHeading number="02." id="momenten-title" size="lg" numberClassName="text-ink" inline={false}>
            Voor elk <em>moment</em>
          </SectionHeading>

          <TabsPrimitive.List aria-label="Kies een moment" className="mt-9 flex flex-wrap gap-3 lg:gap-3.5">
            {moments.map((m) => (
              <TabsPrimitive.Trigger
                key={m.id}
                value={m.id}
                className="rounded-full bg-cream px-6 py-3.5 text-pill font-medium tracking-pill text-ink transition-colors hover:bg-white data-[state=active]:bg-rose-700 data-[state=active]:text-white lg:px-[30px] lg:py-4"
              >
                {m.label}
              </TabsPrimitive.Trigger>
            ))}
          </TabsPrimitive.List>
        </div>

        {moments.map((m) => (
          <TabsPrimitive.Content key={m.id} value={m.id} className="data-[state=inactive]:hidden">
            <p className="relative z-10 mt-10 font-script text-script-lg lg:max-w-[48%]">{m.line}</p>
            {/* Foto steekt boven het blok uit, zoals de rozen in het design */}
            <div className="relative mt-8 lg:absolute lg:-top-[60px] lg:right-[110px] lg:mt-0 lg:w-[min(30vw,380px)]">
              <MediaFrame
                media={m.role}
                sizes="(min-width: 1024px) 380px, 90vw"
                aspect="4/5"
                className="rounded-card shadow-float"
              />
            </div>
          </TabsPrimitive.Content>
        ))}

        <Rose className="pointer-events-none absolute -top-8 right-4 z-20 w-24 lg:-top-[70px] lg:right-[40px] lg:w-[150px]" />
        <Rose
          color="roze"
          className="pointer-events-none absolute right-[42%] bottom-[-30px] z-20 hidden w-[130px] lg:block"
        />
        <Rose className="pointer-events-none absolute right-[50px] bottom-[-50px] z-20 hidden w-[190px] lg:block" />

        <Link to="/configurator" className={buttonVariants({ className: 'relative z-10 mt-8 lg:mt-12' })}>
          Stel jouw boeket samen.
        </Link>
      </TabsPrimitive.Root>
    </section>
  )
}
