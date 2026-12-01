import { AnimatePresence, motion } from 'motion/react'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { useState } from 'react'
import { Link } from 'react-router'
import { MediaFrame } from '@/components/media/MediaFrame'
import { reveal } from '@/components/motion/reveal'
import { Rose, RoseCluster } from '@/components/roses/RoseCluster'
import { buttonVariants } from '@/components/ui/button'
import { roles, type Media } from '@/data/assets'
import { cn } from '@/lib/utils'
import { SectionHeading } from './SectionHeading'

const moments = [
  { id: 'aanzoek', label: 'Aanzoek', line: 'Eén vraag. Honderd rozen.', media: roles['moment-aanzoek'], focus: '55% 40%' },
  { id: 'bruiloft', label: 'Bruiloft', line: 'Voor de dag waarop alles begint.', media: roles['moment-bruiloft'], focus: '50% 50%' },
  { id: 'geboorte', label: 'Geboorte', line: 'Welkom, kleine wereld.', media: roles['moment-geboorte'], focus: '50% 50%' },
  { id: 'verjaardag', label: 'Verjaardag', line: 'Nog een jaar om van te houden.', media: roles['moment-verjaardag'], focus: '50% 45%' },
  { id: 'gewoon-omdat', label: 'Gewoon omdat', line: 'Liefde heeft geen reden nodig.', media: roles['moment-gewoon-omdat'], focus: '50% 55%' },
] as const

const ease = [0.22, 1, 0.36, 1] as const

/** Foto van een moment. Zonder foto (nog geen geboortefoto): getekende rozen in zachte tinten. */
function MomentImage({ media, focus, sizes }: { media: Media; focus: string; sizes: string }) {
  if (media.kind === 'photo') {
    return <MediaFrame media={media} sizes={sizes} aspect="4/5" focus={focus} className="size-full" />
  }
  return (
    <div className="grid size-full place-items-center bg-blush-300">
      <RoseCluster count={30} colors={['roze', 'wit']} gypsophila className="w-[86%]" />
    </div>
  )
}

/** Foto die kruist bij een ander moment (vervaagt + zoomt zacht uit). */
function Crossfade({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.div
        key={id}
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.07 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.7, ease }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

/**
 * Voor elk moment — een groot typografisch lijstje links, rechts een foto die per moment wisselt.
 * Eerder een terracotta blok met pills; nu editorial: grote Bodoni-namen (actief = rozenrode bol, cursief, rozenrood en naar voren geschoven),
 * een grote foto met terracotta paneel erachter, en de volgende foto die er schuin overheen valt.
 * Toegankelijk als verticale tabs (pijltje omhoog/omlaag); muis-hover selecteert ook.
 */
export function MomentsSection() {
  const [value, setValue] = useState<string>(moments[0].id)
  const index = moments.findIndex((m) => m.id === value)
  const active = moments[index]
  const next = moments[(index + 1) % moments.length]

  return (
    <section
      id="momenten"
      aria-labelledby="momenten-title"
      className="px-page mx-auto flex h-[calc(var(--app-h)-var(--header-h))] min-h-[520px] scroll-mt-[var(--header-h)] max-w-page snap-start lg:snap-always items-center"
    >
      <TabsPrimitive.Root
        value={value}
        onValueChange={setValue}
        orientation="vertical"
        className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-0"
      >
        <div className="relative z-10 lg:col-span-6">
          <SectionHeading id="momenten-title" size="md">
            Voor elk <em>moment</em>
          </SectionHeading>

          <TabsPrimitive.List aria-label="Kies een moment" className="mt-4 flex flex-col items-start lg:mt-[min(2rem,calc(3.5*var(--sv)))]">
            {moments.map((m) => (
              <TabsPrimitive.Trigger
                key={m.id}
                value={m.id}
                onMouseEnter={() => setValue(m.id)}
                className="group relative flex items-center rounded-full py-0.5 text-left font-display text-[clamp(2.2rem,min(5.2vw,calc(8.2*var(--sv))),4.75rem)] leading-[1.05] text-ink-muted transition-colors duration-300 hover:text-ink"
              >
                {/* Rozenrode bol die van het vorige naar het nieuwe moment glijdt (los element: geen kleurflits in de tekst) */}
                {value === m.id && (
                  <motion.span
                    layoutId="moment-dot"
                    aria-hidden="true"
                    className="absolute top-[calc(50%-0.11em)] left-0 size-[0.22em] rounded-full bg-rose-700"
                    transition={{ type: 'spring', stiffness: 380, damping: 26, mass: 0.8 }}
                  />
                )}
                <span className="origin-left transition-[transform,color] duration-500 group-data-[state=active]:translate-x-[0.5em] group-data-[state=active]:scale-[1.04] group-data-[state=active]:text-rose-700 group-data-[state=active]:italic ">
                  {m.label}
                </span>
              </TabsPrimitive.Trigger>
            ))}
          </TabsPrimitive.List>

          {moments.map((m) => (
            <TabsPrimitive.Content key={m.id} value={m.id} className="mt-4 lg:mt-[min(1.75rem,calc(3*var(--sv)))]">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease }}
                className="font-script text-[2rem] leading-tight text-rose-700 lg:text-script-lg"
              >
                {m.line}
              </motion.p>
            </TabsPrimitive.Content>
          ))}

          <Link to="/configurator" className={buttonVariants({ className: 'mt-6 hidden lg:mt-[min(2rem,calc(3.5*var(--sv)))] lg:inline-flex' })}>
            Stel jouw boeket samen.
          </Link>
        </div>

        {/* Beeld: terracotta paneel, grote foto, volgende foto en rozen */}
        <motion.div
          {...reveal(0.1, 40, 0.2)}
          className="relative mx-auto lg:col-span-6 lg:mr-12 lg:ml-auto"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-3 translate-y-3 rounded-card bg-terracotta lg:translate-x-8 lg:translate-y-8 lg:rounded-section"
          />
          <div
            className={cn(
              'relative aspect-[4/5] w-[calc(min(calc(33*var(--sv)),58vw)*4/5)] overflow-hidden rounded-card shadow-float',
              'lg:w-[calc(min(calc(66*var(--sv)),600px)*4/5)] lg:rounded-section',
            )}
          >
            <Crossfade id={active.id}>
              <MomentImage media={active.media} focus={active.focus} sizes="(min-width: 1024px) 40vw, 40vw" />
            </Crossfade>
            <div className="pointer-events-none absolute inset-2 rounded-[inherit] border border-white/60 lg:inset-3.5" />
          </div>

          {/* De volgende foto valt er schuin overheen */}
          <div className="absolute -bottom-6 -left-16 hidden aspect-[4/5] w-[36%] -rotate-[5deg] overflow-hidden rounded-card shadow-float ring-4 ring-cream lg:block">
            <Crossfade id={next.id}>
              <MomentImage media={next.media} focus={next.focus} sizes="18vw" />
            </Crossfade>
          </div>

          <Rose className="pointer-events-none absolute -top-4 -right-4 z-10 w-16 lg:-top-10 lg:-right-10 lg:w-[130px]" />
          <Rose
            color="roze"
            rotate={60}
            className="pointer-events-none absolute -right-2 -bottom-4 z-10 hidden w-24 lg:-right-14 lg:bottom-[12%] lg:block lg:w-[110px]"
          />
        </motion.div>
      </TabsPrimitive.Root>
    </section>
  )
}
