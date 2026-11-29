import { cn } from '@/lib/utils'
import { InstagramIcon, TikTokIcon } from '@/components/brand/SocialIcons'
import { MediaFrame } from '@/components/media/MediaFrame'
import { buttonVariants } from '@/components/ui/button'
import { site } from '@/config/site'
import { roles } from '@/data/assets'
import { SectionHeading } from './SectionHeading'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

const videoFrames = [
  { media: roles['social-video-1'], className: '' },
  { media: roles['social-video-2'], className: 'lg:mb-[60px]' }, // middelste kader hoger (design)
  { media: roles['social-video-3'], className: '' },
]

/**
 * Asymmetrische mozaïek: wisselende breedtes, verhoudingen en verspringingen
 * (geen raster van gelijke kaarten). Mobiel: twee verspringende kolommen.
 */
const mosaic = [
  { cls: 'lg:w-[30%]', aspect: '3/4', focus: '50% 45%' },
  { cls: 'mt-12 lg:mt-28 lg:w-[24%]', aspect: '4/5', focus: '50% 50%' },
  { cls: '-mt-8 lg:mt-0 lg:w-[20%]', aspect: '3/4', focus: '50% 60%' },
  { cls: 'lg:mt-16 lg:w-[26%]', aspect: '1/1', focus: '50% 40%' },
]

export function SocialSection() {
  return (
    <section id="volg-ons" aria-labelledby="social-title" className="px-page mx-auto max-w-page scroll-mt-6 py-16 lg:py-20">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:gap-10">
        <div className="lg:flex-1">
          <SectionHeading number="03." id="social-title" size="md" inline={false}>
            {site.stats.views} keer <em>gezien</em>
          </SectionHeading>
          <p className="mt-5 max-w-[380px] text-lead font-light">
            {site.stats.followers} volgers wachten op het volgende boeket. Volg ons op {site.socials.instagram.handle} en{' '}
            {site.socials.tiktok.handle}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={site.socials.instagram.url} {...ext} className={buttonVariants({ variant: 'outline' })}>
              <InstagramIcon /> Volg ons op Instagram
            </a>
            <a href={site.socials.tiktok.url} {...ext} className={buttonVariants({ variant: 'outline' })}>
              <TikTokIcon /> Volg ons op TikTok
            </a>
          </div>
        </div>

        {/* Mobiel: horizontaal swipen; desktop: drie kaders naast elkaar */}
        <ul
          aria-label="Video's van FLORES."
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:items-end lg:gap-6 lg:overflow-visible lg:px-0"
        >
          {videoFrames.map((v, i) => (
            <li key={i} className={cn('w-[62vw] max-w-[230px] shrink-0 snap-center lg:w-[230px]', v.className)}>
              <MediaFrame media={v.media} sizes="230px" aspect="9/16" className="rounded-card" />
            </li>
          ))}
        </ul>
      </div>

      <ul aria-label="Foto's van FLORES." className="mt-16 grid grid-cols-2 items-start gap-3 lg:mt-24 lg:flex lg:gap-6">
        {roles['social-grid'].map((media, i) => (
          <li key={i} className={mosaic[i]?.cls}>
            <MediaFrame
              media={media}
              sizes="(min-width: 1024px) 30vw, 50vw"
              aspect={mosaic[i]?.aspect}
              focus={mosaic[i]?.focus}
              className="rounded-card"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
