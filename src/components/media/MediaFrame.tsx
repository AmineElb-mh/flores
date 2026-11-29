import { cn } from '@/lib/utils'
import type { Media } from '@/data/assets'
import { RoseCluster } from '@/components/roses/RoseCluster'
import { MediaPlaceholder } from './MediaPlaceholder'
import { ResponsiveImage } from './ResponsiveImage'
import { SocialVideo } from './SocialVideo'

interface MediaFrameProps {
  media: Media
  sizes: string
  aspect?: string
  priority?: boolean
  focus?: string
  className?: string
}

/** Rendert elke rol uit assets.ts, ongeacht of het een foto, video, illustratie of placeholder is. */
export function MediaFrame({ media, sizes, aspect, priority, focus, className }: MediaFrameProps) {
  switch (media.kind) {
    case 'photo':
      return (
        <ResponsiveImage
          photo={media.photo}
          sizes={sizes}
          aspect={aspect}
          priority={priority}
          focus={focus}
          className={className}
        />
      )
    case 'video':
      return <SocialVideo video={media.video} sizes={sizes} className={className} />
    case 'illustration':
      return <RoseCluster count={media.roses} gypsophila={media.roses >= 50} className={className} />
    case 'tiktok':
      return null // TikTok-video's worden door SocialSection met TikTokPlayer getoond
    case 'placeholder':
      return <MediaPlaceholder label={media.label} tone={media.tone} aspect={aspect} className={cn(className)} />
  }
}
