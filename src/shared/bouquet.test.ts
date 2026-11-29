import { describe, expect, it } from 'vitest'
import { bouquetSchema, DEFAULT_BOUQUET, personalisationSchema } from './bouquet'

const parseP = (p: unknown) => personalisationSchema.safeParse(p)

describe('bouquetSchema', () => {
  it('accepteert het standaardboeket', () => {
    expect(bouquetSchema.safeParse(DEFAULT_BOUQUET).success).toBe(true)
  })

  it('weigert onbekende kleur, afwerking of leveringsmethode', () => {
    expect(bouquetSchema.safeParse({ ...DEFAULT_BOUQUET, color: 'blauw' }).success).toBe(false)
    expect(bouquetSchema.safeParse({ ...DEFAULT_BOUQUET, finish: 'goud' }).success).toBe(false)
    expect(bouquetSchema.safeParse({ ...DEFAULT_BOUQUET, delivery: { method: 'drone' } }).success).toBe(false)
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

  it('accepteert accenten, & en ♥ maar geen onprintbare tekens', () => {
    expect(parseP({ names: 'Zoë & Noé ♥' }).success).toBe(true)
    expect(parseP({ ribbon: 'Voor altijd ja, Sofie!' }).success).toBe(true)
    expect(parseP({ ribbon: 'hoi <script>' }).success).toBe(false)
    expect(parseP({ ribbon: 'tab\u0000' }).success).toBe(false)
    expect(parseP({ ribbon: 'twee\nregels' }).success).toBe(false)
  })
})
