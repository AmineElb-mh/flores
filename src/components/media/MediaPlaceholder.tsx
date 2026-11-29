import { cn } from '@/lib/utils'
import { ImageIcon, Play } from 'lucide-react'
import type { Media } from '@/data/assets'

type Tone = Extract<Media, { kind: 'placeholder' }>['tone']

const tones: Record<Tone, string> = {
  blush: 'bg-blush-400 text-ink',
  rose: 'bg-rose-700 text-white',
  terracotta: 'bg-terracotta text-ink',
  cream: 'bg-gypsophila text-ink',
}

/**
 * Placeholder in merkstijl voor ontbrekend materiaal (zoals de [VIDEO]-kaders in het design).
 * Zichtbaar gemarkeerd zodat het niet per ongeluk live gaat.
 */
export function MediaPlaceholder({
  label,
  tone,
  aspect = '9/16',
  className,
}: {
  label: string
  tone: Tone
  aspect?: string
  className?: string
}) {
  return (
    <div
      role="img"
      aria-label={`Binnenkort: ${label}`}
      data-placeholder
      className={cn('relative flex items-end overflow-hidden rounded-card p-5', tones[tone], className)}
      style={{ aspectRatio: aspect }}
    >
      {/* Verticale kaders zijn video-plekken: speelknop in het midden */}
      {aspect === '9/16' && (
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <span className="grid size-16 place-items-center rounded-full bg-white/25 ring-1 ring-current/30 backdrop-blur-sm">
            <Play strokeWidth={1.5} className="ml-0.5 size-6 fill-current" />
          </span>
        </span>
      )}
      <span className="relative flex items-center gap-2 text-nav">
        <ImageIcon strokeWidth={1.5} className="size-4" aria-hidden="true" />
        {label}
      </span>
    </div>
  )
}
