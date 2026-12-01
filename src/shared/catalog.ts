/**
 * Productcatalogus — gedeeld door client (weergave) en server (prijsberekening, fase 6).
 * Bron: officiële prijslijst FLORES. (design/prijslijst.png). Bedragen in eurocent.
 *
 * [AANNAME, goedgekeurd 29-11-2026] Afwerking en personalisatie inbegrepen, behalve
 * tekst op lint (€ 5). Gipskruid-rand is optioneel (€ 10). Bezorging € 10, afhalen gratis. Waarden gemarkeerd met TODO
 * nog bevestigen bij FLORES.
 */

export const ROSE_TIERS = [
  { count: 10, price: 2000 },
  { count: 20, price: 3500 },
  { count: 30, price: 5000 },
  { count: 40, price: 6500 },
  { count: 50, price: 8000 },
  { count: 100, price: 15000 },
  { count: 150, price: 24000 },
] as const

export type RoseCount = (typeof ROSE_TIERS)[number]['count']
export const ROSE_COUNTS = ROSE_TIERS.map((t) => t.count) as [RoseCount, ...RoseCount[]]

export const roseTier = (count: RoseCount) => ROSE_TIERS.find((t) => t.count === count)!

/**
 * Rozenkleuren. Een boeket heeft 1 of 2 kleuren (wens klant, 29-11-2026).
 * Nieuwe kleur? Eén regel hier + een tint in roseGeometry.ts.
 */
export const COLORS = {
  rood: { label: 'Rood' },
  roze: { label: 'Roze' },
  wit: { label: 'Wit' },
  lila: { label: 'Lila' },
  geel: { label: 'Geel' },
} as const
export type ColorId = keyof typeof COLORS
export const MAX_COLORS = 2

/** Bloemenletter (letter van gipskruid op het boeket) kan vanaf 30 rozen (bevestigd door klant). */
export const LETTER_MIN_ROSES = 30

/** Afwerkingen (parels en basket zijn op verzoek van de klant geschrapt, 29-11-2026). */
export const FINISHES = {
  'folie-wit': { label: 'Folie wit', price: 0 }, // TODO
  'folie-zwart': { label: 'Folie zwart', price: 0 }, // TODO
} as const
export type FinishId = keyof typeof FINISHES

/** Gipskruid-rand: optioneel, los van de afwerking en niet inbegrepen. */
export const GYPSOPHILA = { label: 'Gipskruid-rand', price: 1000 } as const

/**
 * Lint: kleur van het lint en van de tekst. Niet elke combinatie is leesbaar: dezelfde kleur als het lint,
 * en wit of goud op roze, worden geweigerd (zie RIBBON_INK_CONFLICTS).
 */
export const RIBBON_COLORS = { wit: { label: 'Wit' }, zwart: { label: 'Zwart' }, roze: { label: 'Roze' } } as const
export const RIBBON_INKS = { goud: { label: 'Goud' }, wit: { label: 'Wit' }, zwart: { label: 'Zwart' } } as const
export type RibbonColor = keyof typeof RIBBON_COLORS
export type RibbonInk = keyof typeof RIBBON_INKS
export const DEFAULT_RIBBON_COLOR: RibbonColor = 'wit'
export const DEFAULT_RIBBON_INK: RibbonInk = 'goud'
export const RIBBON_INK_CONFLICTS: Record<RibbonColor, RibbonInk[]> = {
  wit: ['wit'],
  zwart: ['zwart'],
  roze: ['wit', 'goud'], // goud op lichtroze is slecht leesbaar
}

/** Eén personalisatie per boeket (klant, 29-11-2026); elke personalisatie kost hetzelfde. */
export const PERSONALISATION_PRICE = 500
export const PERSONALISATION_PRICES = {
  letter: PERSONALISATION_PRICE,
  names: PERSONALISATION_PRICE,
  ribbon: PERSONALISATION_PRICE,
} as const

export const DELIVERY = {
  bezorgen: { label: 'Bezorging', price: 1000 },
  afhalen: { label: 'Afhalen in de winkel', price: 0 },
} as const
export type DeliveryMethod = keyof typeof DELIVERY

/** Sweets & extra's uit de prijslijst. `max` = maximum per boeket. */
export const EXTRAS = {
  'chocolade-reep': { label: 'Chocoladereep', group: 'sweets', price: 500, max: 5 },
  'chocolade-mand-smal': { label: 'Chocolademand smal', group: 'sweets', price: 5000, max: 3 },
  'chocolade-mand-medium': { label: 'Chocolademand medium', group: 'sweets', price: 8500, max: 3 },
  'chocolade-mand-large': { label: 'Chocolademand large', group: 'sweets', price: 12000, max: 3 },
  'macarons-8': { label: 'Macarons (8 st.)', group: 'sweets', price: 2000, max: 5 },
  'macarons-10': { label: 'Macarons (10 st.)', group: 'sweets', price: 2500, max: 5 },
  'ballon-rond': { label: 'Ballon rond', group: 'extras', price: 300, max: 20 },
  'ballon-hart': { label: 'Ballon hart', group: 'extras', price: 400, max: 20 },
  'kaart-klein': { label: 'Luxe kaart klein', group: 'extras', price: 500, max: 3 },
  'kaart-groot': { label: 'Luxe kaart groot', group: 'extras', price: 1000, max: 3 },
  'teddy-35': { label: 'Teddy 35 cm', group: 'extras', price: 2500, max: 3 },
  'teddy-100': { label: 'Teddy 100 cm', group: 'extras', price: 6000, max: 2 },
  'teddy-160': { label: 'Teddy 160 cm', group: 'extras', price: 16000, max: 1 },
  'teddy-220': { label: 'Teddy 220 cm', group: 'extras', price: 23000, max: 1 },
} as const
export type ExtraId = keyof typeof EXTRAS

export const keysOf = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]
