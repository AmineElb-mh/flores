import { describe, expect, it } from 'vitest'
import { addressSchema, bouquetSchema, colorsSchema, DEFAULT_BOUQUET, draftBouquetSchema, personalisationSchema, ribbonStyle } from './bouquet'

const parseP = (p: unknown) => personalisationSchema.safeParse(p)
const address = { recipientName: 'Sofie Peeters', street: 'Meir 1', postalCode: '2000', city: 'Antwerpen' }
const complete = {
  ...DEFAULT_BOUQUET,
  delivery: { method: 'bezorgen', date: '2026-12-24', slot: '12-15', address },
}

describe('boeket', () => {
  it('accepteert het standaardboeket als concept', () => {
    expect(draftBouquetSchema.safeParse(DEFAULT_BOUQUET).success).toBe(true)
  })

  it('vraagt voor een volledig boeket datum, tijdslot en adres', () => {
    expect(bouquetSchema.safeParse(DEFAULT_BOUQUET).success).toBe(false)
    expect(bouquetSchema.safeParse(complete).success).toBe(true)
  })

  it('afhalen heeft geen adres nodig, wel een afhaalslot', () => {
    expect(bouquetSchema.safeParse({ ...DEFAULT_BOUQUET, delivery: { method: 'afhalen', date: '2026-12-24', slot: '10-11' } }).success).toBe(true)
    expect(bouquetSchema.safeParse({ ...DEFAULT_BOUQUET, delivery: { method: 'afhalen', date: '2026-12-24', slot: '12-15' } }).success).toBe(false)
  })

  it('weigert onbekende kleur, afwerking of leveringsmethode', () => {
    expect(draftBouquetSchema.safeParse({ ...DEFAULT_BOUQUET, colors: ['blauw'] }).success).toBe(false)
    expect(draftBouquetSchema.safeParse({ ...DEFAULT_BOUQUET, finish: 'goud' }).success).toBe(false)
    expect(draftBouquetSchema.safeParse({ ...DEFAULT_BOUQUET, delivery: { method: 'drone' } }).success).toBe(false)
  })
})

describe('kleuren (maximaal 2)', () => {
  it('accepteert 1 of 2 verschillende kleuren', () => {
    expect(colorsSchema.safeParse(['rood']).success).toBe(true)
    expect(colorsSchema.safeParse(['rood', 'wit']).success).toBe(true)
  })
  it('weigert 0, 3 of dubbele kleuren', () => {
    expect(colorsSchema.safeParse([]).success).toBe(false)
    expect(colorsSchema.safeParse(['rood', 'roze', 'wit']).success).toBe(false)
    expect(colorsSchema.safeParse(['rood', 'rood']).success).toBe(false)
  })
})

describe('bloemenletter', () => {
  const withLetter = (count: number, colors: string[]) =>
    draftBouquetSchema.safeParse({ ...DEFAULT_BOUQUET, count, colors, personalisation: { letter: 'S' } })

  it('kan vanaf 50 rozen, met één of twee kleuren (de letter is van gipskruid)', () => {
    expect(withLetter(50, ['rood']).success).toBe(true)
    expect(withLetter(150, ['wit', 'rood']).success).toBe(true)
  })
  it('niet onder 50 rozen', () => {
    const r = withLetter(40, ['rood'])
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.message).toBe('Een bloemenletter kan vanaf 50 rozen.')
  })
})

describe('lint', () => {
  const r = (p: object) => personalisationSchema.safeParse({ ribbon: 'Hallo', ...p })

  it('standaard wit lint met gouden tekst', () => {
    expect(r({}).success).toBe(true)
    expect(ribbonStyle({})).toEqual({ color: 'wit', ink: 'goud' })
  })
  it('accepteert wit of zwart lint met goud, wit of zwart tekst, behalve dezelfde kleur', () => {
    expect(r({ ribbonColor: 'zwart', ribbonInk: 'wit' }).success).toBe(true)
    expect(r({ ribbonColor: 'zwart', ribbonInk: 'goud' }).success).toBe(true)
    expect(r({ ribbonColor: 'wit', ribbonInk: 'zwart' }).success).toBe(true)
  })
  it('weigert tekst in dezelfde kleur als het lint (onleesbaar)', () => {
    expect(r({ ribbonColor: 'wit', ribbonInk: 'wit' }).success).toBe(false)
    expect(r({ ribbonColor: 'zwart', ribbonInk: 'zwart' }).success).toBe(false)
    // standaardlint is wit: witte tekst zonder lintkleur is dus ook onleesbaar
    expect(r({ ribbonInk: 'wit' }).error?.issues[0]?.message).toBe('Kies een andere tekstkleur dan de kleur van het lint.')
  })
  it('weigert onbekende kleuren', () => {
    expect(r({ ribbonColor: 'rood' }).success).toBe(false)
    expect(r({ ribbonInk: 'zilver' }).success).toBe(false)
  })
})

describe('personalisatie', () => {
  it('maakt van de letter een hoofdletter', () => {
    expect(parseP({ letter: ' s ' }).data?.letter).toBe('S')
  })
  it('weigert meer dan één letter of een cijfer', () => {
    expect(parseP({ letter: 'AB' }).success).toBe(false)
    expect(parseP({ letter: '7' }).success).toBe(false)
  })
  it('behandelt lege velden als niet ingevuld', () => {
    expect(parseP({ letter: '', names: '  ', ribbon: '' }).data).toEqual({})
  })
  it('beperkt de linttekst tot 40 tekens', () => {
    expect(parseP({ ribbon: 'a'.repeat(40) }).success).toBe(true)
    const r = parseP({ ribbon: 'a'.repeat(41) })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.message).toBe('De linttekst mag maximaal 40 tekens bevatten.')
  })
  it('accepteert accenten, & en ♥ maar geen onprintbare tekens of regeleindes', () => {
    expect(parseP({ names: 'Zoë & Noé ♥' }).success).toBe(true)
    expect(parseP({ ribbon: 'Voor altijd ja, Sofie!' }).success).toBe(true)
    expect(parseP({ ribbon: 'hoi <script>' }).success).toBe(false)
    expect(parseP({ ribbon: 'tab\u0000' }).success).toBe(false)
    expect(parseP({ ribbon: 'twee\nregels' }).success).toBe(false)
  })
})

describe('adres', () => {
  it('accepteert een adres binnen de leverzone', () => {
    expect(addressSchema.safeParse(address).success).toBe(true)
  })
  it('weigert een postcode buiten de leverzone', () => {
    const r = addressSchema.safeParse({ ...address, postalCode: '9000', city: 'Gent' })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.message).toMatch(/bezorgen \(nog\) niet/)
  })
  it('vraagt een huisnummer en een geldige postcode', () => {
    expect(addressSchema.safeParse({ ...address, street: 'Meir' }).success).toBe(false)
    expect(addressSchema.safeParse({ ...address, postalCode: '200' }).success).toBe(false)
  })
})
