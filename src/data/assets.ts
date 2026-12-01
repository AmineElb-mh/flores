/**
 * FLORES. — centrale media-registry.
 *
 * 1. `photos`  — elk beeld met Nederlandse alt-tekst en (indien van toepassing) wie erop staat.
 *                Afmetingen, breedtes en dominante kleur komen uit assets.generated.json
 *                (`npm run images`).
 * 2. `videos`  — verticale social-video's (mp4 + webm + poster).
 * 3. `roles`   — welke media waar op de site staat. Iets vervangen = één regel hier aanpassen.
 */
import generatedJson from './assets.generated.json'

interface GeneratedPhoto {
  path: string
  width: number
  height: number
  widths: number[]
  color: string
}
const generated = generatedJson as Record<string, GeneratedPhoto>

/* ------------------------------------------------------------------ foto's */

export type PhotoId = string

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

const photoMeta: Record<string, Pick<Photo, 'alt' | 'people' | 'credit'>> = {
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
  'hero-sluier-breed': {
    alt: 'Een hand in een bordeauxrode handschoen rust op een rond boeket rode rozen onder een doorzichtige tule sluier met gipskruid-rand en de tekst “Will you complete my deen?”, op een stenen balustrade (liggend beeld)',
    people: 'Alleen een hand met handschoen en een mouw (geen gezicht)',
  },
  'boeket-geboorte': {
    alt: 'Groot roze boeket in een witte hoedendoos met het FLORES.-logo: roze en paarse rozen, hortensia, roze lelies, anjers en gipskruid',
  },
  'tiktok-geboorte': {
    alt: 'Een man draagt een enorm roze boeket met lelies, hortensia en rozen in een witte doos door een parkeergarage, met de tekst “POV: your wife just gave birth to a baby girl”',
    people: 'Man van opzij (gezicht deels zichtbaar)',
  },
  'tiktok-aanzoek': {
    alt: 'Een man van achteren draagt een enorm boeket rode rozen met een dikke rand van gipskruid en een zwart lint met een huwelijksvraag, door een Antwerpse straat',
    people: 'Man van achteren (hoofd en baard zichtbaar) · voornaam op het lint · nummerplaat vervaagd',
  },
  'tiktok-150': {
    alt: 'Een enorm boeket van 150 roze rozen met een rand van gipskruid en een hoofdletter S met een hartje van gipskruid, in wit papier door een straat',
    people: 'Persoon half in beeld, zonder gezicht',
  },
  'hero-sluier': {
    alt: 'Een hand in een bordeauxrode handschoen rust op een rond boeket rode rozen onder een doorzichtige tule sluier, met een rand van gipskruid en de tekst “Will you complete my deen?”',
    people: 'Alleen een hand met handschoen en een mouw (geen gezicht)',
  },
  'rozen-10': {
    alt: 'Boeket van 10 rode rozen met witte gipskruid-trosjes in zwart-grijs verpakkingspapier, met een FLORES.-label',
    people: 'Persoon half in beeld, zonder gezicht',
  },
  'rozen-20': {
    alt: 'Boeket van 20 rode rozen in wit verpakkingspapier met een witte strik, vastgehouden in een tuin',
    people: 'Persoon half in beeld, zonder gezicht',
  },
  'rozen-30': {
    alt: 'Rond boeket van 30 paarse en roze rozen met gipskruid en een wit lint met de tekst “Manar, will you complete my deen?”',
    people: 'Persoon half in beeld · voornaam op het lint',
  },
  'rozen-40': {
    alt: 'Rond boeket van 40 rode rozen met een wit lint met de namen “Serag & Nora” en een ring, op een zuil',
    people: 'Voornamen van een koppel op het lint',
  },
  'rozen-50': {
    alt: 'Rond boeket van 50 rode rozen in zwart verpakkingspapier met een zwart lint met de naam “Mursal”',
    people: 'Voornaam op het lint',
  },
  'rozen-100': {
    alt: 'Groot boeket van rode rozen in wit papier met een wit lint met een verjaardagswens, gedragen door een man van achteren',
    people: 'Man van achteren (hoofd en baard zichtbaar) · voornaam op het lint',
  },
  'rozen-150': {
    alt: 'Enorm rond boeket van 150 rode rozen met een zwart lint met de tekst “Selma, will you complete my deen?”',
    people: 'Persoon half in beeld, zonder gezicht · voornaam op het lint',
  },
  'popup-salon': {
    alt: 'De FLORES.-flowerbar op een evenement in een barokke zaal: een witte toonbank met het FLORES.-logo, een parasol met franjes en een rek vol verse rozen',
  },
}

/** Standaard alt-tekst voor foto's zonder eigen beschrijving, bv. `rozen-30` → "Boeket van 30 rozen". */
function defaultMeta(id: string): Pick<Photo, 'alt'> {
  const n = id.match(/^rozen-(\d+)$/)?.[1]
  return { alt: n ? `Boeket van ${n} rozen` : 'Foto van FLORES.' }
}

export const photos = Object.fromEntries(
  Object.keys(generated).map((id) => [id, { id, ...generated[id], ...(photoMeta[id] ?? defaultMeta(id)) }]),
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
  /** TikTok-video: speler laadt pas na een klik (geen externe scripts bij het openen van de pagina). */
  | { kind: 'tiktok'; id: string; title: string; caption: string; tone: 'blush' | 'rose' | 'terracotta'; poster?: Photo }
  | { kind: 'placeholder'; label: string; tone: 'blush' | 'rose' | 'terracotta' | 'cream' }

const photo = (id: PhotoId): Media => ({ kind: 'photo', photo: photos[id] })

/**
 * Foto voor een aantal rozen: `assets-src/collectie/rozen-<aantal>.jpg` (daarna `npm run images`).
 * Is die er nog niet, dan blijft de getekende SVG-roos staan (of `fallback`).
 */
const bouquetPhoto = (n: number, fallback?: PhotoId): Media => {
  const own = photos[`rozen-${n}`] as Photo | undefined
  if (own) return { kind: 'photo', photo: own }
  return fallback ? photo(fallback) : roses(n)
}
const tiktok = (id: string, title: string, caption: string, tone: 'blush' | 'rose' | 'terracotta', poster?: PhotoId): Media => ({
  kind: 'tiktok',
  id,
  title,
  caption,
  tone,
  poster: poster ? photos[poster] : undefined,
})
const roses = (n: number): Media => ({ kind: 'illustration', roses: n })

export const roles = {
  hero: photo('hero-sluier'),
  flowerbar: photo('popup-salon'),

  // Collectie: een foto per aantal rozen (aan te leveren), tot dan de SVG-roos.
  // [LET OP] rozen-100 is op 29-11-2026 aangeleverd als "70 rozen"; de prijslijst heeft geen 70 maar wel 100.
  'collectie-10': bouquetPhoto(10),
  'collectie-20': bouquetPhoto(20),
  'collectie-30': bouquetPhoto(30),
  'collectie-40': bouquetPhoto(40),
  'collectie-50': bouquetPhoto(50),
  'collectie-100': bouquetPhoto(100, 'boeket-namen-datum'),
  'collectie-150': bouquetPhoto(150),

  // Voor elk moment
  'moment-aanzoek': photo('aanzoek-deen'),
  'moment-bruiloft': photo('bruiloft-henna'),
  'moment-geboorte': photo('boeket-geboorte'),
  'moment-verjaardag': photo('basket-roze-lelies'),
  'moment-gewoon-omdat': photo('kegelboeket-salon'),

  // Social-sectie: drie verticale videokaders (design) + foto-mozaïek
  // TikTok-video's (id's uit de embedcodes van de klant); de cover is een beeld uit de video, lokaal opgeslagen
  'social-video-1': tiktok('7676775184619113750', 'Your wife just gave birth to a baby girl', 'Een boeket voor de bevalling', 'blush', 'tiktok-geboorte'),
  'social-video-2': tiktok('7575389451866672417', 'Almost forgot that this is the whole point', 'Het boeket waar het om draait', 'rose', 'tiktok-aanzoek'),
  'social-video-3': tiktok('7706511815609421089', '150 stems', '150 rozen en een letter van gipskruid', 'terracotta', 'tiktok-150'),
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
