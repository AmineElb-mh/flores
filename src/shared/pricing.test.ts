import { describe, expect, it } from 'vitest'
import { DEFAULT_BOUQUET } from './bouquet'
import { DELIVERY, EXTRAS, ROSE_TIERS } from './catalog'
import { priceBouquet, quoteFromInput } from './pricing'

const pickup = { ...DEFAULT_BOUQUET, delivery: { method: 'afhalen' as const } }

describe('priceBouquet', () => {
  it.each(ROSE_TIERS)('$count rozen kost € $price cent volgens de prijslijst (afhalen)', ({ count, price }) => {
    expect(priceBouquet({ ...pickup, count }).total).toBe(price)
  })

  it('volgt de officiële prijslijst exact', () => {
    expect(ROSE_TIERS.map((t) => [t.count, t.price / 100])).toEqual([
      [10, 20],
      [20, 35],
      [30, 50],
      [40, 65],
      [50, 80],
      [100, 150],
      [150, 240],
    ])
  })

  it('rekent € 10 voor bezorging en niets voor afhalen', () => {
    expect(priceBouquet({ ...pickup, delivery: { method: 'bezorgen' } }).total - priceBouquet(pickup).total).toBe(
      DELIVERY.bezorgen.price,
    )
    expect(DELIVERY.bezorgen.price).toBe(1000)
  })

  it('rekent € 5 voor elke personalisatie: bloemenletter, naam + datum of lint', () => {
    const base = priceBouquet(pickup).total
    expect(priceBouquet({ ...pickup, personalisation: { letter: 'S' } }).total).toBe(base + 500)
    expect(priceBouquet({ ...pickup, personalisation: { names: 'Jakub & Narjiss', date: '2026-11-28' } }).total).toBe(base + 500)
    expect(priceBouquet({ ...pickup, personalisation: { date: '2026-11-28' } }).total).toBe(base + 500) // naam + datum = één regel
    expect(priceBouquet({ ...pickup, personalisation: { ribbon: 'Voor altijd ja, Sofie' } }).total).toBe(base + 500)
  })

  it('rekent € 10 voor de optionele gipskruid-rand', () => {
    expect(priceBouquet({ ...pickup, gypsophila: true }).total - priceBouquet(pickup).total).toBe(1000)
    expect(priceBouquet(pickup).lines.some((l) => l.id === 'gipskruid')).toBe(false)
  })

  it('vermenigvuldigt extra’s met het aantal', () => {
    const q = priceBouquet({ ...pickup, extras: [{ id: 'ballon-hart', qty: 3 }, { id: 'teddy-35', qty: 1 }] })
    expect(q.total).toBe(5000 + 3 * EXTRAS['ballon-hart'].price + EXTRAS['teddy-35'].price)
    expect(q.lines.find((l) => l.id === 'extra:ballon-hart')).toMatchObject({ qty: 3, amount: 1200 })
  })

  it('totaal is altijd de som van de regels, in hele centen', () => {
    const q = priceBouquet({
      ...DEFAULT_BOUQUET,
      count: 150,
      colors: ['rood', 'wit'],
      finish: 'folie-zwart',
      personalisation: { ribbon: 'Ja!' },
      extras: [{ id: 'chocolade-mand-large', qty: 1 }, { id: 'macarons-10', qty: 2 }],
    })
    expect(q.total).toBe(q.lines.reduce((s, l) => s + l.amount, 0))
    expect(Number.isInteger(q.total)).toBe(true)
    expect(q.total).toBe(24000 + 0 + 500 + 12000 + 5000) // lint € 5, afhalen: geen bezorging
  })

  it('noemt beide kleuren in de rozenregel', () => {
    expect(priceBouquet({ ...pickup, colors: ['rood', 'wit'] }).lines[0].label).toBe('30 rozen, rood & wit')
  })

  it('toont regels zoals in het design', () => {
    const q = priceBouquet({ ...DEFAULT_BOUQUET, personalisation: { ribbon: 'Voor altijd ja, Sofie' }, delivery: { method: 'bezorgen' } })
    expect(q.lines.map((l) => l.label)).toEqual(['30 rozen, rood', 'Folie wit', 'Lint met tekst', 'Bezorging'])
  })

  it('rekent standaard de afhaalprijs: bezorging komt er pas bij als de klant dat kiest', () => {
    expect(DEFAULT_BOUQUET.delivery.method).toBe('afhalen')
    const q = priceBouquet(DEFAULT_BOUQUET)
    expect(q.total).toBe(5000)
    expect(q.lines.at(-1)).toMatchObject({ label: 'Afhalen in de winkel', amount: 0 })
    expect(priceBouquet({ ...DEFAULT_BOUQUET, delivery: { method: 'bezorgen' } }).total).toBe(6000)
  })

  it('lintkleur en tekstkleur kosten niets extra', () => {
    const plain = priceBouquet({ ...pickup, personalisation: { ribbon: 'Hallo' } }).total
    expect(priceBouquet({ ...pickup, personalisation: { ribbon: 'Hallo', ribbonColor: 'roze', ribbonInk: 'goud' } }).total).toBe(plain)
    expect(priceBouquet({ ...pickup, personalisation: { ribbon: 'Hallo', ribbonColor: 'zwart', ribbonInk: 'wit' } }).total).toBe(plain)
  })
})

describe('quoteFromInput (servergebruik)', () => {
  it('negeert een meegestuurde prijs van de client', () => {
    const r = quoteFromInput({ ...DEFAULT_BOUQUET, total: 1, price: 1, lines: [{ amount: 1 }] })
    expect(r.ok && r.quote.total).toBe(5000)
  })

  it('weigert een aantal dat niet op de prijslijst staat', () => {
    expect(quoteFromInput({ ...DEFAULT_BOUQUET, count: 70 }).ok).toBe(false)
    expect(quoteFromInput({ ...DEFAULT_BOUQUET, count: '30' }).ok).toBe(false)
  })

  it('weigert meer dan twee kleuren', () => {
    expect(quoteFromInput({ ...DEFAULT_BOUQUET, colors: ['rood', 'roze', 'wit'] }).ok).toBe(false)
  })

  it('weigert onbekende of te veel extra’s', () => {
    expect(quoteFromInput({ ...DEFAULT_BOUQUET, extras: [{ id: 'gratis-auto', qty: 1 }] }).ok).toBe(false)
    expect(quoteFromInput({ ...DEFAULT_BOUQUET, extras: [{ id: 'teddy-220', qty: 2 }] }).ok).toBe(false)
    expect(quoteFromInput({ ...DEFAULT_BOUQUET, extras: [{ id: 'ballon-rond', qty: 0 }] }).ok).toBe(false)
    expect(quoteFromInput({ ...DEFAULT_BOUQUET, extras: [{ id: 'ballon-rond', qty: 1.5 }] }).ok).toBe(false)
    expect(
      quoteFromInput({ ...DEFAULT_BOUQUET, extras: [{ id: 'ballon-rond', qty: 1 }, { id: 'ballon-rond', qty: 1 }] }).ok,
    ).toBe(false)
  })

  it('rekent geen lint aan voor lege of enkel-spatie-tekst', () => {
    const r = quoteFromInput({ ...DEFAULT_BOUQUET, personalisation: { ribbon: '   ' } })
    expect(r.ok && r.quote.lines.some((l) => l.id === 'lint')).toBe(false)
  })
})
