/**
 * Prijsberekening — de ENIGE plek waar prijzen berekend worden.
 * Client: alleen om te tonen. Server (fase 6): rekent bij elke bestelling opnieuw
 * op basis van gevalideerde invoer; een prijs van de client wordt nooit vertrouwd.
 */
import { pricingInputSchema, type PricingInput } from './bouquet'
import { COLORS, DELIVERY, EXTRAS, FINISHES, GYPSOPHILA, PERSONALISATION_PRICES, roseTier } from './catalog'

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

/** Minimaal wat de prijs bepaalt; zowel een concept- als een volledig boeket voldoet. */
type Pricable = Pick<PricingInput, 'count' | 'colors' | 'finish' | 'gypsophila' | 'personalisation' | 'extras'> & {
  delivery: Pick<PricingInput['delivery'], 'method'>
}

export const colorLabel = (colors: PricingInput['colors']) =>
  colors.map((c) => COLORS[c].label.toLowerCase()).join(' & ')

/** Berekent de prijs van een al gevalideerd boeket. */
export function priceBouquet(b: Pricable): Quote {
  const lines: QuoteLine[] = [
    { id: 'rozen', label: `${b.count} rozen, ${colorLabel(b.colors)}`, amount: roseTier(b.count).price },
    { id: `afwerking:${b.finish}`, label: FINISHES[b.finish].label, amount: FINISHES[b.finish].price },
  ]
  if (b.gypsophila) lines.push({ id: 'gipskruid', label: GYPSOPHILA.label, amount: GYPSOPHILA.price })

  const p = b.personalisation
  if (p.letter) lines.push({ id: 'letter', label: `Bloemenletter ‘${p.letter}’`, amount: PERSONALISATION_PRICES.letter })
  if (p.names || p.date) lines.push({ id: 'naam-datum', label: 'Sluier', amount: PERSONALISATION_PRICES.names })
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
  const parsed = pricingInputSchema.safeParse(input)
  if (!parsed.success) return { ok: false as const, error: parsed.error }
  return { ok: true as const, bouquet: parsed.data, quote: priceBouquet(parsed.data) }
}

