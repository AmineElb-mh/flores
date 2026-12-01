/**
 * Getypeerd boeket-model + Zod-validatie. Eén bron voor configurator (client) en API (server).
 *
 * - `draftBouquetSchema`: wat de configurator bewaart (levering mag nog onvolledig zijn)
 * - `pricingInputSchema`: alles wat de prijs bepaalt
 * - `bouquetSchema`: volledig ingevuld boeket (winkelwagen, checkout, server)
 * Tijdsgebonden regels (datum, tijdslot) staan in delivery.ts → checkTiming(…, now).
 */
import { z } from 'zod'
import {
  COLORS,
  DEFAULT_RIBBON_COLOR,
  DEFAULT_RIBBON_INK,
  DELIVERY,
  EXTRAS,
  FINISHES,
  keysOf,
  LETTER_MIN_ROSES,
  MAX_COLORS,
  RIBBON_COLORS,
  RIBBON_INK_CONFLICTS,
  RIBBON_INKS,
  ROSE_COUNTS,
  type ExtraId,
} from './catalog'
import { isDeliverablePostcode, isValidISODate, SLOT_IDS, SLOTS } from './delivery'

/** Tekst die op een lint of in script gedrukt kan worden: letters, cijfers, spaties, gangbare leestekens, ♥. */
const PRINTABLE = /^[\p{L}\p{N} .,!?'’"&+\-:()/♥❤]*$/u

/** Lege of enkel-spatie-invoer telt als "niet ingevuld". */
const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { error: `${label} mag maximaal ${max} tekens bevatten.` })
    .regex(PRINTABLE, { error: `${label} bevat tekens die we niet kunnen drukken.` })
    .transform((v) => (v ? v : undefined))
    .optional()

/** Namen op de sluier: letters (ook met accenten), spaties, & - ' . en ♥; minstens 2, hoogstens 40 tekens. */
const NAMES = /^\p{L}[\p{L} .&'’\-♥]*$/u

const sluierNames = z
  .string()
  .trim()
  .refine((v) => v === '' || v.length >= 2, { error: 'Vul minstens 2 tekens in.' })
  .refine((v) => v.length <= 40, { error: 'De namen mogen maximaal 40 tekens bevatten.' })
  .refine((v) => v === '' || NAMES.test(v), {
    error: 'Gebruik enkel letters, spaties en & - ’ . (geen cijfers of emoji).',
  })
  .transform((v) => (v ? v : undefined))
  .optional()

/** Datum op de sluier, bewaard als ISO (jjjj-mm-dd) en gedrukt als dd.mm.jjjj. */
const sluierDate = z
  .string()
  .trim()
  .refine((v) => v === '' || isValidISODate(v), { error: 'Kies een geldige datum.' })
  .transform((v) => (v ? v : undefined))
  .optional()

export const personalisationSchema = z.object({
  /** Eén hoofdletter, gevormd met gipskruid-bloemetjes op het boeket (bloemenletter). */
  letter: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]?$/, { error: 'Kies één letter (A–Z).' })
    .transform((v) => (v ? v : undefined))
    .optional(),
  /** Namen in script op een doorzichtige sluier over het boeket, bv. "Jakub & Narjiss". */
  names: sluierNames,
  /** Datum in script op de sluier (ISO, bv. 2026-11-28). */
  date: sluierDate,
  /** Tekst op het lint. */
  ribbon: optionalText(40, 'De linttekst'),
  /** Wit of zwart lint (standaard wit). */
  ribbonColor: z.enum(keysOf(RIBBON_COLORS)).optional(),
  /** Goud, wit of zwart letters op het lint (standaard goud). */
  ribbonInk: z.enum(keysOf(RIBBON_INKS)).optional(),
}).superRefine((p, ctx) => {
  // Maximaal één personalisatie tegelijk
  const chosen = [!!p.letter, !!(p.names || p.date), !!p.ribbon].filter(Boolean).length
  if (chosen > 1) ctx.addIssue({ code: 'custom', path: [], message: 'Kies één personalisatie: een bloemenletter, sluier of tekst op lint.' })
  if (p.date && !p.names) ctx.addIssue({ code: 'custom', path: ['names'], message: 'Vul de namen in voor op de sluier.' })
  // Onleesbare tekstkleur op het lint
  const color = p.ribbonColor ?? DEFAULT_RIBBON_COLOR
  const ink = p.ribbonInk ?? DEFAULT_RIBBON_INK
  if (p.ribbon && RIBBON_INK_CONFLICTS[color].includes(ink))
    ctx.addIssue({ code: 'custom', path: ['ribbonInk'], message: 'Kies een andere tekstkleur: deze is slecht leesbaar op dit lint.' })
})

/** Opmaak van het lint met standaardwaarden. */
export const ribbonStyle = (p: { ribbonColor?: keyof typeof RIBBON_COLORS; ribbonInk?: keyof typeof RIBBON_INKS }) => ({
  color: p.ribbonColor ?? DEFAULT_RIBBON_COLOR,
  ink: p.ribbonInk ?? DEFAULT_RIBBON_INK,
})

export const extrasSchema = z
  .array(z.object({ id: z.enum(keysOf(EXTRAS)), qty: z.int().min(1) }))
  .max(Object.keys(EXTRAS).length)
  .superRefine((lines, ctx) => {
    const seen = new Set<ExtraId>()
    for (const [i, line] of lines.entries()) {
      if (seen.has(line.id)) ctx.addIssue({ code: 'custom', path: [i, 'id'], message: 'Dubbele extra.' })
      seen.add(line.id)
      const max = EXTRAS[line.id].max
      if (line.qty > max)
        ctx.addIssue({ code: 'custom', path: [i, 'qty'], message: `Maximaal ${max}× ${EXTRAS[line.id].label}.` })
    }
  })

export const colorsSchema = z
  .array(z.enum(keysOf(COLORS)))
  .min(1, { error: 'Kies minstens één kleur.' })
  .max(MAX_COLORS, { error: `Kies maximaal ${MAX_COLORS} kleuren.` })
  .refine((c) => new Set(c).size === c.length, { error: 'Kies twee verschillende kleuren.' })

const coreShape = {
  count: z.literal(ROSE_COUNTS, { error: 'Kies een aantal rozen.' }),
  colors: colorsSchema,
  finish: z.enum(keysOf(FINISHES)),
  /** Gipskruid-rand (optioneel, € 10). */
  gypsophila: z.boolean(),
  personalisation: personalisationSchema,
  extras: extrasSchema,
}

type CoreLike = { count: number; colors: string[]; personalisation: { letter?: string } }

/** Regels tussen velden: een bloemenletter past pas vanaf een bepaald aantal rozen. */
function coreRules(b: CoreLike, ctx: z.RefinementCtx) {
  if (b.personalisation.letter && b.count < LETTER_MIN_ROSES)
    ctx.addIssue({ code: 'custom', path: ['personalisation', 'letter'], message: `Een bloemenletter kan vanaf ${LETTER_MIN_ROSES} rozen.` })
}

/* ------------------------------------------------------------------ levering */

const isoDate = z.string().refine(isValidISODate, { error: 'Ongeldige datum.' })

export const addressSchema = z.object({
  recipientName: z.string().trim().min(2, { error: 'Vul de naam van de ontvanger in.' }).max(80),
  street: z
    .string()
    .trim()
    .min(3, { error: 'Vul straat en huisnummer in.' })
    .max(120)
    .regex(/\d/, { error: 'Vergeet het huisnummer niet.' }),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{4}$/, { error: 'Een Belgische postcode heeft 4 cijfers.' })
    .refine(isDeliverablePostcode, { error: 'We bezorgen (nog) niet in deze postcode. Kies afhalen of stuur ons een berichtje.' }),
  city: z.string().trim().min(2, { error: 'Vul de gemeente in.' }).max(60),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[\d\s/.-]{8,20})?$/, { error: 'Ongeldig telefoonnummer.' })
    .optional(),
  note: z.string().trim().max(200, { error: 'Maximaal 200 tekens.' }).optional(),
})
export type Address = z.output<typeof addressSchema>

export const EMPTY_ADDRESS = { recipientName: '', street: '', postalCode: '', city: '', phone: '', note: '' }

const slotFor = (method: keyof typeof SLOTS) =>
  z.enum(SLOTS[method].map((s) => s.id) as [string, ...string[]], { error: 'Kies een tijdslot.' })

export const deliverySchema = z.discriminatedUnion('method', [
  z.object({ method: z.literal('bezorgen'), date: isoDate, slot: slotFor('bezorgen'), address: addressSchema }),
  z.object({ method: z.literal('afhalen'), date: isoDate, slot: slotFor('afhalen') }),
])

/** Levering zoals de configurator ze bewaart: alles optioneel, adres als losse strings. */
export const deliveryDraftSchema = z.object({
  method: z.enum(keysOf(DELIVERY)),
  date: isoDate.optional(),
  slot: z.enum(SLOT_IDS).optional(),
  address: z.record(z.string(), z.string().max(200)).optional(),
})

/* ------------------------------------------------------------------ schema's */

export const pricingInputSchema = z
  .object({ ...coreShape, delivery: z.object({ method: z.enum(keysOf(DELIVERY)) }) })
  .superRefine(coreRules)

export const draftBouquetSchema = z.object({ ...coreShape, delivery: deliveryDraftSchema }).superRefine(coreRules)

export const bouquetSchema = z.object({ ...coreShape, delivery: deliverySchema }).superRefine(coreRules)

export type PricingInput = z.output<typeof pricingInputSchema>
export type DraftBouquet = z.output<typeof draftBouquetSchema>
export type Bouquet = z.output<typeof bouquetSchema>
export type BouquetInput = z.input<typeof bouquetSchema>

/** Startwaarden: 30 rozen, rood, witte folie zonder gipskruid-rand en afhalen (bezorging, € 10, kiest de klant pas in de laatste stap). */
export const DEFAULT_BOUQUET: DraftBouquet = {
  count: 30,
  colors: ['rood'],
  finish: 'folie-wit',
  gypsophila: false,
  personalisation: {},
  extras: [],
  delivery: { method: 'afhalen', address: { ...EMPTY_ADDRESS } },
}
