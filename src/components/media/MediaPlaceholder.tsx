import { cn } from '@/lib/utils'
import { ImageIcon } from 'lucide-react'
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
      <span className="flex items-center gap-2 text-nav">
        <ImageIcon strokeWidth={1.5} className="size-4" aria-hidden="true" />
        {label}
      </span>
    </div>
  )
}
