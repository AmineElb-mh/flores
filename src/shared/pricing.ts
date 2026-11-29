/**
 * Prijsberekening — de ENIGE plek waar prijzen berekend worden.
 * Client: alleen om te tonen. Server (fase 6): rekent bij elke bestelling opnieuw
 * op basis van gevalideerde invoer; een prijs van de client wordt nooit vertrouwd.
 */
import { bouquetSchema, type Bouquet, type BouquetInput } from './bouquet'
import { COLORS, DELIVERY, EXTRAS, FINISHES, PERSONALISATION_PRICES, roseTier } from './catalog'

export interface QuoteLine {
  id: string
  label: string
  /** Totaal voor deze regel in eurocent. */
  amount: number
  qty?: number
}

export interface Quote {
  lines: QuoteLine[]
  /** Totaal in eurocent. */
  total: number
  currency: 'EUR'
}

/** Berekent de prijs van een al gevalideerd boeket. */
export function priceBouquet(b: Bouquet): Quote {
  const lines: QuoteLine[] = [
    { id: 'rozen', label: `${b.count} rozen, ${COLORS[b.color].label.toLowerCase()}`, amount: roseTier(b.count).price },
    { id: `afwerking:${b.finish}`, label: FINISHES[b.finish].label, amount: FINISHES[b.finish].price },
  ]

  const p = b.personalisation
  if (p.letter) lines.push({ id: 'letter', label: `Letter ‘${p.letter}’ in rozen`, amount: PERSONALISATION_PRICES.letter })
  if (p.names || p.date) lines.push({ id: 'naam-datum', label: 'Naam + datum', amount: PERSONALISATION_PRICES.names })
  if (p.ribbon) lines.push({ id: 'lint', label: 'Lint met tekst', amount: PERSONALISATION_PRICES.ribbon })

  for (const e of b.extras) {
    const extra = EXTRAS[e.id]
    lines.push({ id: `extra:${e.id}`, label: extra.label, qty: e.qty, amount: extra.price * e.qty })
  }

  const d = DELIVERY[b.delivery.method]
  lines.push({ id: `levering:${b.delivery.method}`, label: d.label, amount: d.price })

  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0), currency: 'EUR' }
}

/** Valideert ruwe invoer (bv. request body) en berekent de prijs. */
export function quoteFromInput(input: unknown) {
  const parsed = bouquetSchema.safeParse(input)
  if (!parsed.success) return { ok: false as const, error: parsed.error }
  return { ok: true as const, bouquet: parsed.data, quote: priceBouquet(parsed.data) }
}

export type { Bouquet, BouquetInput }
