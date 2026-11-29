/**
 * Getypeerd boeket-model + Zod-validatie. Eén bron voor configurator (client) en API (server).
 * Leveringsdetails (datum, tijdslot, adres, zones) volgen in fase 4/6.
 */
import { z } from 'zod'
import { COLORS, DELIVERY, EXTRAS, FINISHES, keysOf, ROSE_COUNTS, type ExtraId } from './catalog'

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

export const personalisationSchema = z.object({
  /** Eén hoofdletter, gevormd met rozen. */
  letter: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]?$/, { error: 'Kies één letter (A–Z).' })
    .transform((v) => (v ? v : undefined))
    .optional(),
  /** Namen in script, bv. "Jakub & Narjiss". */
  names: optionalText(40, 'De namen'),
  /** Datum in script, vrij formaat zoals op hun boeketten (bv. 28.11.2026). */
  date: optionalText(20, 'De datum'),
  /** Tekst op het lint. */
  ribbon: optionalText(40, 'De linttekst'),
})

export const extraLineSchema = z.object({
  id: z.enum(keysOf(EXTRAS)),
  qty: z.int().min(1),
})

export const extrasSchema = z
  .array(extraLineSchema)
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

export const bouquetSchema = z.object({
  count: z.literal(ROSE_COUNTS, { error: 'Kies een aantal rozen.' }),
  color: z.enum(keysOf(COLORS)),
  finish: z.enum(keysOf(FINISHES)),
  personalisation: personalisationSchema,
  extras: extrasSchema,
  delivery: z.object({
    method: z.enum(keysOf(DELIVERY)),
  }),
})

export type BouquetInput = z.input<typeof bouquetSchema>
export type Bouquet = z.output<typeof bouquetSchema>

/** Startwaarden (design: 30 rozen, rood, gipskruid-rand). */
export const DEFAULT_BOUQUET: Bouquet = {
  count: 30,
  color: 'rood',
  finish: 'gipskruid',
  personalisation: {},
  extras: [],
  delivery: { method: 'bezorgen' },
}
