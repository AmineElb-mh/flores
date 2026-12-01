const euro = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' })
const euroRound = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

/** ISO-datum (2026-11-28) → zoals gedrukt op de sluier: "28.11.2026". */
export const sluierDate = (iso: string) => iso.split('-').reverse().join('.')

/** Eurocent → "€ 20" (rond bedrag) of "€ 22,50". */
export function formatEuro(cents: number) {
  return (cents % 100 === 0 ? euroRound : euro).format(cents / 100)
}
