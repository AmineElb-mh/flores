import { Play } from 'lucide-react'
import { TikTokIcon } from '@/components/brand/SocialIcons'
import type { Photo } from '@/data/assets'
import { ResponsiveImage } from './ResponsiveImage'
import { cn } from '@/lib/utils'

const tones = {
  blush: 'bg-blush-400 text-ink',
  rose: 'bg-rose-700 text-white',
  terracotta: 'bg-terracotta text-ink',
} as const

/** Officiële TikTok-speler (player v1). Stil, herhalend, zonder verwante video's. */
const playerUrl = (id: string) =>
  `https://www.tiktok.com/player/v1/${id}?autoplay=1&muted=1&loop=1&rel=0&music_info=0&description=0`

/**
 * TikTok-video als verticaal kader. Privacy en snelheid: bij het openen van de pagina gebeurt er niets bij TikTok.
 * Pas na een klik op afspelen laden we de speler (en dus de scripts en cookies van TikTok).
 * `active` komt van buiten, zodat er altijd maar één speler tegelijk draait.
 */
export function TikTokPlayer({
  id,
  title,
  caption,
  tone,
  poster,
  active,
  onPlay,
  className,
}: {
  id: string
  title: string
  caption: string
  tone: keyof typeof tones
  /** Cover (een beeld uit de video, lokaal opgeslagen). Zonder cover: een effen kaart in merkkleur. */
  poster?: Photo
  active: boolean
  onPlay: () => void
  className?: string
}) {
  return (
    <div className={cn('relative aspect-[9/16] overflow-hidden rounded-card', tones[tone], className)}>
      {active ? (
        <iframe
          src={playerUrl(id)}
          title={title}
          className="absolute inset-0 size-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Speel video af: ${title}`}
          className={cn('group absolute inset-0 flex flex-col items-center justify-center gap-4 p-4 text-center', poster && 'text-white')}
        >
          {poster && (
            <>
              <ResponsiveImage photo={poster} sizes="(min-width: 1024px) 20vw, 50vw" aspect="9/16" alt="" className="absolute inset-0 size-full" />
              {/* Donkere verloop onderaan en een lichte waas: de speelknop en het label blijven leesbaar */}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/10" />
            </>
          )}
          <span className="relative grid size-16 place-items-center rounded-full bg-white/25 ring-1 ring-current/30 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
            <Play strokeWidth={1.5} className="ml-0.5 size-6 fill-current" aria-hidden="true" />
          </span>
          {/* Met cover staat de tekst al in beeld; zonder cover tonen we de bijschrift-tekst */}
          {!poster && <span className="font-script text-[1.6rem] leading-tight">{caption}</span>}
          <span className="absolute bottom-4 left-4 flex items-center gap-2 text-nav">
            <TikTokIcon size={16} /> TikTok
          </span>
        </button>
      )}
    </div>
  )
}
