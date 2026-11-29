import { MediaFrame } from '@/components/media/MediaFrame'
import { roles } from '@/data/assets'

/**
 * Asymmetrische fotomozaïek op één scherm: wisselende verhoudingen en verspringingen,
 * hoogtes volgen de schermhoogte (dvh). Geen raster van gelijke kaarten.
 */
const mosaic = [
  { ratio: 3 / 4, focus: '50% 45%', lift: '' },
  { ratio: 4 / 5, focus: '50% 50%', lift: 'mt-8 lg:mt-24' },
  { ratio: 3 / 4, focus: '50% 60%', lift: 'lg:-mt-10' },
  { ratio: 1, focus: '50% 40%', lift: 'mt-8 lg:mt-16' },
]

export function PhotoSection() {
  return (
    <section
      aria-label="Foto's van FLORES."
      className="px-page mx-auto flex h-dvh min-h-[560px] max-w-page snap-start flex-col justify-center gap-4 lg:gap-8"
    >
      <p className="font-script text-script-lg text-rose-700 lg:text-center">elk boeket een verhaal</p>
      <ul className="grid grid-cols-2 items-start gap-3 lg:flex lg:gap-6">
        {roles['social-grid'].map((media, i) => (
          <li
            key={i}
            style={{ '--ar': mosaic[i]?.ratio } as React.CSSProperties}
            className={`h-[26dvh] lg:h-[min(54dvh,500px)] lg:min-w-0 lg:flex-[var(--ar)_1_0%] ${mosaic[i]?.lift ?? ''}`}
          >
            <MediaFrame
              media={media}
              sizes="(min-width: 1024px) 25vw, 50vw"
              focus={mosaic[i]?.focus}
              className="size-full rounded-card"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
