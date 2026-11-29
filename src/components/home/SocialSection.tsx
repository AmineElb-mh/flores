import { motion } from 'motion/react'
import { useState } from 'react'
import { InstagramIcon, TikTokIcon } from '@/components/brand/SocialIcons'
import { MediaFrame } from '@/components/media/MediaFrame'
import { TikTokPlayer } from '@/components/media/TikTokPlayer'
import { reveal } from '@/components/motion/reveal'
import { buttonVariants } from '@/components/ui/button'
import { site } from '@/config/site'
import { roles } from '@/data/assets'
import { cn } from '@/lib/utils'
import { SectionHeading } from './SectionHeading'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

const videoFrames = [
  { media: roles['social-video-1'], className: 'lg:translate-y-[calc(3*var(--sv))]' },
  { media: roles['social-video-2'], className: 'lg:-translate-y-[calc(4*var(--sv))]' }, // middelste kader hoger (design)
  { media: roles['social-video-3'], className: 'lg:translate-y-[calc(3*var(--sv))]' },
]

const follow = buttonVariants({ variant: 'outline', className: 'px-5 py-3 lg:px-[30px] lg:py-4' })

/**
 * 03 — één scherm: tekst links, drie verticale videokaders rechts, alles verticaal gecentreerd.
 * Kaderhoogte volgt de schermhoogte (dvh), breedte = hoogte × 9/16. De foto's staan in PhotoSection.
 */
export function SocialSection() {
  // Eén speler tegelijk: een nieuwe klik vervangt de vorige weer door zijn poster
  const [playing, setPlaying] = useState<number | null>(null)
  return (
    <section
      id="volg-ons"
      aria-labelledby="social-title"
      className="px-page mx-auto flex h-[calc(100dvh-var(--header-h))] min-h-[520px] scroll-mt-[var(--header-h)] max-w-page snap-start snap-always flex-col justify-center gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-14"
    >
      <div className="lg:max-w-[480px]">
        <SectionHeading id="social-title" size="md">
          {site.stats.views} keer <em>gezien</em>
        </SectionHeading>
        <p className="mt-3 max-w-[380px] text-[1rem] leading-snug font-light lg:mt-6 lg:text-lead">
          {site.stats.followers} volgers wachten op het volgende boeket. Volg ons op {site.socials.instagram.handle} en{' '}
          {site.socials.tiktok.handle}.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5 lg:mt-9 lg:gap-3">
          <a href={site.socials.instagram.url} {...ext} className={follow}>
            <InstagramIcon /> <span className="sr-only lg:not-sr-only">Volg ons op</span> Instagram
          </a>
          <a href={site.socials.tiktok.url} {...ext} className={follow}>
            <TikTokIcon /> <span className="sr-only lg:not-sr-only">Volg ons op</span> TikTok
          </a>
        </div>
        <p className="mt-4 max-w-[380px] text-label leading-snug text-ink-muted lg:mt-6">
          Een video start pas als je op afspelen drukt. Dan laadt de TikTok-speler, met de cookies van TikTok.
        </p>
      </div>

      {/* Mobiel: horizontaal swipen; desktop: drie kaders naast elkaar */}
      <ul
        aria-label="Video's van FLORES."
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:snap-none lg:items-center lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {videoFrames.map((v, i) => (
          <motion.li
            key={i}
            {...reveal(0.15 + i * 0.12, 60, 0.2)}
            className={cn(
              'w-[calc(min(calc(40*var(--sv)),360px)*9/16)] shrink-0 snap-center lg:w-[calc(min(calc(54*var(--sv)),500px)*9/16)] lg:snap-align-none',
              v.className,
            )}
          >
            {v.media.kind === 'tiktok' ? (
              <TikTokPlayer
                id={v.media.id}
                title={v.media.title}
                caption={v.media.caption}
                tone={v.media.tone}
                poster={v.media.poster}
                active={playing === i}
                onPlay={() => setPlaying(i)}
              />
            ) : (
              <MediaFrame media={v.media} sizes="300px" aspect="9/16" className="rounded-card" />
            )}
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
