import { cn } from '@/lib/utils'
import { useEffect, useRef, useState } from 'react'
import { fallbackSrc, type Video, photos } from '@/data/assets'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { ResponsiveImage } from './ResponsiveImage'

interface SocialVideoProps {
  video: Video
  sizes: string
  className?: string
}

/**
 * Verticale social-video:
 * - muted, loop, playsInline, poster
 * - bronnen pas geladen als het kader in de buurt komt (lazy)
 * - speelt alleen in beeld, pauzeert erbuiten (IntersectionObserver)
 * - prefers-reduced-motion → statisch posterbeeld, geen video
 */
export function SocialVideo({ video, sizes, className }: SocialVideoProps) {
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLVideoElement>(null)
  const [activated, setActivated] = useState(false)
  const poster = photos[video.poster]

  useEffect(() => {
    const el = ref.current
    if (!el || reduced) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActivated(true)
          el.play().catch(() => {
            /* autoplay geweigerd (bv. energiebesparing) — poster blijft staan */
          })
        } else {
          el.pause()
        }
      },
      { rootMargin: '200px 0px', threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  // Bronnen zijn net toegevoegd → opnieuw laden en starten
  useEffect(() => {
    if (activated) ref.current?.load()
  }, [activated])

  if (reduced) {
    return <ResponsiveImage photo={poster} sizes={sizes} aspect="9/16" alt={video.label} className={className} />
  }

  return (
    <video
      ref={ref}
      className={cn('block aspect-[9/16] w-full object-cover', className)}
      style={{ backgroundColor: poster.color }}
      poster={fallbackSrc(poster)}
      muted
      loop
      playsInline
      preload="none"
      aria-label={video.label}
      onLoadedData={(e) => {
        const el = e.currentTarget
        const r = el.getBoundingClientRect()
        if (r.top < innerHeight && r.bottom > 0) el.play().catch(() => {})
      }}
    >
      {activated && video.webm && <source src={video.webm} type="video/webm" />}
      {activated && <source src={video.mp4} type="video/mp4" />}
    </video>
  )
}
