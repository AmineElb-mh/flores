/**
 * Productcatalogus — gedeeld door client (weergave) en server (prijsberekening, fase 6).
 * Bron: officiële prijslijst FLORES. (design/prijslijst.png). Bedragen in eurocent.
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

export const roseTier = (count: RoseCount) => ROSE_TIERS.find((t) => t.count === count)!
