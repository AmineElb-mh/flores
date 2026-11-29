/**
 * FLORES. — centrale media-registry.
 *
 * 1. `photos`  — elk beeld met Nederlandse alt-tekst en (indien van toepassing) wie erop staat.
 *                Afmetingen, breedtes en dominante kleur komen uit assets.generated.json
 *                (`npm run images`).
 * 2. `videos`  — verticale social-video's (mp4 + webm + poster).
 * 3. `roles`   — welke media waar op de site staat. Iets vervangen = één regel hier aanpassen.
 */
import generated from './assets.generated.json'

/* ------------------------------------------------------------------ foto's */

export type PhotoId = keyof typeof generated

export interface Photo {
  id: PhotoId
  /** Pad zonder suffix, bv. /assets/social/photos/popup-salon → -768.avif */
  path: string
  width: number
  height: number
  widths: number[]
  /** Dominante kleur, getoond als achtergrond tijdens het laden. */
  color: string
  alt: string
  /** Herkenbare personen of persoonsgegevens op het beeld (toestemming bevestigd 29-11-2026). */
  people?: string
  credit?: string
}

const photoMeta: Record<PhotoId, Pick<Photo, 'alt' | 'people' | 'credit'>> = {
  'aanzoek-deen': {
    alt: 'Een stralende vrouw houdt een groot rond boeket rode rozen met een rand van gipskruid en de tekst “Will you complete my deen?”',
    people: 'Herkenbare vrouw (gezicht zichtbaar)',
  },
  'basket-roze-lelies': {
    alt: 'Weelderige mand met roze lelies, hortensia, trosrozen en gipskruid naast een gouden spiegel',
  },
  'boeket-namen-datum': {
    alt: 'Rond boeket van honderden rode rozen met gipskruid-rand en de namen “Jakub & Narjiss” en de datum 28.11.2026 in sierlijk schrift, gedragen door een Antwerpse straat',
    people: 'Persoon van achteren · voornamen van een koppel in het boeket · nummerplaat vervaagd',
  },
  'bruiloft-henna': {
    alt: 'Handen met henna en een verlovingsring rusten op een bed van rode rozen',
    people: 'Handen van een bruidspaar (geen gezichten)',
    credit: 'HennaTradition',
  },
  'kegelboeket-salon': {
    alt: 'Klein boeket met roze rozen, een gerbera en witte trosrozen in een witte FLORES.-kegel, in een barokke salon',
  },
  'popup-salon': {
    alt: 'De FLORES.-flowerbar op een evenement in een barokke zaal: een witte toonbank met het FLORES.-logo, een parasol met franjes en een rek vol verse rozen',
  },
}

export const photos = Object.fromEntries(
  (Object.keys(generated) as PhotoId[]).map((id) => [id, { id, ...generated[id], ...photoMeta[id] }]),
) as Record<PhotoId, Photo>

/* ------------------------------------------------------------------ video's */

export interface Video {
  id: string
  mp4: string
  webm?: string
  poster: PhotoId
  /** Korte beschrijving voor schermlezers (video's zijn decoratief en zonder geluid). */
  label: string
  people?: string
}

/** Nog geen video's aangeleverd — zie README › Media voor de ffmpeg-instellingen. */
export const videos: Record<string, Video> = {}

/* ------------------------------------------------------------------ rollen */

export type Media =
  | { kind: 'photo'; photo: Photo }
  | { kind: 'video'; video: Video }
  /** CSS-rozen uit het design (geen foto nodig). */
  | { kind: 'illustration'; roses: number }
  /** Ontbrekend materiaal — toont een placeholder in merkstijl. */
  | { kind: 'placeholder'; label: string; tone: 'blush' | 'rose' | 'terracotta' | 'cream' }

const photo = (id: PhotoId): Media => ({ kind: 'photo', photo: photos[id] })
const roses = (n: number): Media => ({ kind: 'illustration', roses: n })
const placeholder = (label: string, tone: Extract<Media, { kind: 'placeholder' }>['tone']): Media => ({
  kind: 'placeholder',
  label,
  tone,
})

export const roles = {
  hero: photo('aanzoek-deen'),
  flowerbar: photo('popup-salon'),

  // Collectie per aantal rozen — het design gebruikt hier CSS-rozen.
  'collectie-10': roses(10),
  'collectie-20': roses(20),
  'collectie-30': roses(30),
  'collectie-40': roses(40),
  'collectie-50': roses(50),
  'collectie-100': photo('boeket-namen-datum'),
  'collectie-150': roses(150),

  // Voor elk moment
  'moment-aanzoek': photo('aanzoek-deen'),
  'moment-bruiloft': photo('bruiloft-henna'),
  'moment-geboorte': placeholder('Foto geboorteboeket', 'blush'),
  'moment-verjaardag': photo('basket-roze-lelies'),
  'moment-gewoon-omdat': photo('kegelboeket-salon'),

  // Social-sectie: drie verticale videokaders (design) + foto-mozaïek
  'social-video-1': placeholder('Video 1', 'blush'),
  'social-video-2': placeholder('Video 2', 'rose'),
  'social-video-3': placeholder('Video 3', 'terracotta'),
  // Zonder hero- en salonfoto, die staan al elders op de homepage
  'social-grid': [
    photo('boeket-namen-datum'),
    photo('bruiloft-henna'),
    photo('kegelboeket-salon'),
    photo('basket-roze-lelies'),
  ],

  // Configurator: voorbeeld van personalisatie met naam + datum
  'personalisatie-voorbeeld': photo('boeket-namen-datum'),
} satisfies Record<string, Media | Media[]>

export type Role = keyof typeof roles

/* ------------------------------------------------------------------ helpers */

export type ImageFormat = 'avif' | 'webp'

export const srcSet = (p: Photo, format: ImageFormat) =>
  p.widths.map((w) => `${p.path}-${w}.${format} ${w}w`).join(', ')

/** Fallback-src: de breedte die het dichtst bij 768px ligt. */
export const fallbackSrc = (p: Photo) => {
  const w = p.widths.reduce((best, cur) => (Math.abs(cur - 768) < Math.abs(best - 768) ? cur : best))
  return `${p.path}-${w}.webp`
}
