import { motion } from 'motion/react'
import { useState } from 'react'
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
  const [value, setValue] = useState<string>('gewoon-omdat')
  return (
    <section id="momenten" aria-labelledby="momenten-title" className="mx-auto flex h-dvh min-h-[600px] max-w-page snap-start snap-always items-center px-3 lg:px-14">
      <TabsPrimitive.Root
        value={value}
        onValueChange={setValue}
        className="relative block w-full rounded-section bg-terracotta px-6 pt-10 pb-6 lg:min-h-[min(560px,76dvh)] lg:px-16 lg:py-[min(90px,8dvh)]"
      >
        <div className="relative z-10 lg:max-w-[52%]">
          <SectionHeading number="02." id="momenten-title" size="lg" numberClassName="text-ink" inline={false}>
            Voor elk <em>moment</em>
          </SectionHeading>

          <TabsPrimitive.List aria-label="Kies een moment" className="mt-6 flex flex-wrap gap-2 lg:mt-[min(2.25rem,3.5dvh)] lg:gap-3.5">
            {moments.map((m) => (
              <TabsPrimitive.Trigger
                key={m.id}
                value={m.id}
                className="relative rounded-full bg-cream px-5 py-3 text-pill font-medium tracking-pill text-ink transition-[color,background-color,transform] hover:bg-white active:scale-[0.96] data-[state=active]:text-white lg:px-[30px] lg:py-4"
              >
                {value === m.id && (
                  <motion.span
                    layoutId="moment-pill"
                    className="absolute inset-0 rounded-full bg-rose-700"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative">{m.label}</span>
              </TabsPrimitive.Trigger>
            ))}
          </TabsPrimitive.List>
        </div>

        {moments.map((m) => (
          <TabsPrimitive.Content key={m.id} value={m.id} className="data-[state=inactive]:hidden">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mt-4 font-script text-script-lg lg:mt-[min(2.5rem,4dvh)] lg:max-w-[48%]"
            >
              {m.line}
            </motion.p>
            {/* Foto steekt boven het blok uit, zoals de rozen in het design */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 18 }}
              className="relative mx-auto mt-4 w-[calc(21dvh*4/5)] lg:absolute lg:-top-[60px] lg:right-[110px] lg:mx-0 lg:mt-0 lg:w-[min(30vw,380px,calc(52dvh*4/5))]"
            >
              <MediaFrame
                media={m.role}
                sizes="(min-width: 1024px) 380px, 90vw"
                aspect="4/5"
                className="rounded-card shadow-float"
              />
            </motion.div>
          </TabsPrimitive.Content>
        ))}

        <Rose className="pointer-events-none absolute -top-8 right-4 z-20 w-24 lg:-top-[70px] lg:right-[40px] lg:w-[150px]" />
        <Rose
          color="roze"
          className="pointer-events-none absolute right-[42%] bottom-[-3dvh] z-20 hidden w-[130px] lg:block"
        />
        <Rose className="pointer-events-none absolute right-[50px] bottom-[-4dvh] z-20 hidden w-[190px] lg:block" />

        <Link to="/configurator" className={buttonVariants({ className: 'relative z-10 mt-8 hidden lg:mt-[min(3rem,4.5dvh)] lg:inline-flex' })}>
          Stel jouw boeket samen.
        </Link>
      </TabsPrimitive.Root>
    </section>
  )
}
