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

  it('kan vanaf 30 rozen, met één of twee kleuren (de letter is van gipskruid)', () => {
    expect(withLetter(30, ['rood']).success).toBe(true)
    expect(withLetter(150, ['wit', 'rood']).success).toBe(true)
  })
  it('niet onder 30 rozen', () => {
    for (const n of [10, 20]) {
      const r = withLetter(n, ['rood'])
      expect(r.success).toBe(false)
      expect(r.error?.issues[0]?.message).toBe('Een bloemenletter kan vanaf 30 rozen.')
    }
  })
})

describe('lint', () => {
  const r = (p: object) => personalisationSchema.safeParse({ ribbon: 'Hallo', ...p })

  it('standaard wit lint met gouden tekst', () => {
    expect(r({}).success).toBe(true)
    expect(ribbonStyle({})).toEqual({ color: 'wit', ink: 'goud' })
  })
  it('accepteert wit, zwart of roze lint met leesbare tekst', () => {
    expect(r({ ribbonColor: 'zwart', ribbonInk: 'wit' }).success).toBe(true)
    expect(r({ ribbonColor: 'zwart', ribbonInk: 'goud' }).success).toBe(true)
    expect(r({ ribbonColor: 'wit', ribbonInk: 'zwart' }).success).toBe(true)
    expect(r({ ribbonColor: 'roze', ribbonInk: 'goud' }).success).toBe(false) // goud op lichtroze is onleesbaar
    expect(r({ ribbonColor: 'roze', ribbonInk: 'zwart' }).success).toBe(true)
  })
  it('weigert onleesbare combinaties: dezelfde kleur, en wit op roze', () => {
    expect(r({ ribbonColor: 'wit', ribbonInk: 'wit' }).success).toBe(false)
    expect(r({ ribbonColor: 'zwart', ribbonInk: 'zwart' }).success).toBe(false)
    expect(r({ ribbonColor: 'roze', ribbonInk: 'wit' }).success).toBe(false)
    // standaardlint is wit: witte tekst zonder lintkleur is dus ook onleesbaar
    expect(r({ ribbonInk: 'wit' }).error?.issues[0]?.message).toBe('Kies een andere tekstkleur: deze is slecht leesbaar op dit lint.')
  })
  it('weigert onbekende kleuren', () => {
    expect(r({ ribbonColor: 'rood' }).success).toBe(false)
    expect(r({ ribbonInk: 'zilver' }).success).toBe(false)
  })
})

describe('één personalisatie tegelijk', () => {
  const p = (x: object) => personalisationSchema.safeParse(x)
  it('accepteert er één', () => {
    expect(p({ letter: 'S' }).success).toBe(true)
    expect(p({ names: 'Jakub & Narjiss', date: '2026-11-28' }).success).toBe(true) // naam + datum is één personalisatie
    expect(p({ date: '2026-11-28' }).success).toBe(false) // de sluier heeft namen nodig
    expect(p({ ribbon: 'Voor altijd ja' }).success).toBe(true)
    expect(p({}).success).toBe(true)
  })
  it('weigert er twee of meer', () => {
    for (const x of [{ letter: 'S', names: 'Ab' }, { letter: 'S', ribbon: 'Hoi' }, { names: 'Ab', date: '2026-01-01', ribbon: 'Hoi' }, { letter: 'S', names: 'Ab', ribbon: 'Hoi' }]) {
      const r = p(x)
      expect(r.success, JSON.stringify(x)).toBe(false)
      expect(r.error?.issues[0]?.message).toMatch(/Kies één personalisatie/)
    }
  })
})

describe('sluier', () => {
  it('valideert de namen', () => {
    expect(parseP({ names: 'A' }).success).toBe(false)
    expect(parseP({ names: 'Jan 4ever' }).success).toBe(false)
    expect(parseP({ names: 'Jan 😀' }).success).toBe(false)
    expect(parseP({ names: "Jean-Luc & D'Arcy" }).success).toBe(true)
    expect(parseP({ names: 'a'.repeat(41) }).success).toBe(false)
  })
  it('neemt de datum als ISO-datum', () => {
    expect(parseP({ names: 'Jakub & Narjiss', date: '2026-11-28' }).data?.date).toBe('2026-11-28')
    expect(parseP({ names: 'Jakub', date: '28.11.2026' }).success).toBe(false)
    expect(parseP({ names: 'Jakub', date: '2026-02-30' }).success).toBe(false)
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
