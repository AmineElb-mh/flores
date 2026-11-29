const euro = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' })
const euroRound = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

/** Eurocent → "€ 20" (rond bedrag) of "€ 22,50". */
export function formatEuro(cents: number) {
  return (cents % 100 === 0 ? euroRound : euro).format(cents / 100)
}
