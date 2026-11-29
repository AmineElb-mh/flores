import { cn } from '@/lib/utils'
import type { CSSProperties } from 'react'
import { fallbackSrc, srcSet, type Photo } from '@/data/assets'

interface ResponsiveImageProps {
  photo: Photo
  /** `sizes`-attribuut, bv. "(min-width: 768px) 40vw, 100vw". */
  sizes: string
  /** Vaste beeldverhouding van het kader (bv. "3/4"). Standaard: die van de foto. */
  aspect?: string
  /** Boven de vouw: eager laden met hoge prioriteit (LCP). */
  priority?: boolean
  /** Brandpunt bij object-cover, bv. "50% 30%". */
  focus?: string
  className?: string
  imgClassName?: string
  /** Overschrijf de alt-tekst (bv. leeg bij puur decoratief gebruik). */
  alt?: string
}

/** <picture> met AVIF + WebP, vaste aspect-ratio en dominante kleur als placeholder. */
export function ResponsiveImage({
  photo,
  sizes,
  aspect,
  priority = false,
  focus,
  className,
  imgClassName,
  alt,
}: ResponsiveImageProps) {
  const style: CSSProperties = {
    aspectRatio: aspect ?? `${photo.width} / ${photo.height}`,
    backgroundColor: photo.color,
  }
  return (
    <picture className={cn('block overflow-hidden', className)} style={style}>
      <source type="image/avif" srcSet={srcSet(photo, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(photo, 'webp')} sizes={sizes} />
      <img
        src={fallbackSrc(photo)}
        alt={alt ?? photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={cn('size-full object-cover', imgClassName)}
        style={focus ? { objectPosition: focus } : undefined}
      />
    </picture>
  )
}
