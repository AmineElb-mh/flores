import { describe, expect, it } from 'vitest'
import { addDays, bookingWindow, brusselsNow, checkTiming, isDateBookable, isDeliverablePostcode, isLastMinute, slotsFor } from './delivery'

/** Brusselse lokale tijd → Date. Winter = UTC+1, zomer = UTC+2. */
const bxl = (iso: string, offset = '+01:00') => new Date(`${iso}${offset}`)

const available = (method: 'bezorgen' | 'afhalen', date: string, now: Date) =>
  slotsFor(method, date, now).filter((s) => s.available).map((s) => s.slot.id)

describe('tijdzone', () => {
  it('rekent in Brusselse tijd, ook rond middernacht UTC', () => {
    // 23:30 UTC op 30 nov = 00:30 op 1 dec in Brussel
    expect(brusselsNow(new Date('2026-11-30T23:30:00Z'))).toEqual({ date: '2026-12-01', minutes: 30 })
  })
  it('houdt rekening met zomertijd', () => {
    expect(brusselsNow(new Date('2026-07-01T10:00:00Z')).minutes).toBe(12 * 60)
  })
  it('telt dagen correct over de wissel naar wintertijd', () => {
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('datums', () => {
  const now = bxl('2026-11-29T10:00:00')

  it('weigert een datum in het verleden', () => {
    expect(checkTiming({ method: 'bezorgen', date: '2026-11-28', slot: '12-15' }, now)?.message).toBe('Deze datum ligt in het verleden.')
  })
  it('weigert meer dan 90 dagen vooruit', () => {
    const { last } = bookingWindow(now)
    expect(checkTiming({ method: 'bezorgen', date: last, slot: '12-15' }, now)).toBeNull()
    expect(checkTiming({ method: 'bezorgen', date: addDays(last, 1), slot: '12-15' }, now)?.field).toBe('date')
  })
  it('weigert onbestaande datums', () => {
    expect(checkTiming({ method: 'afhalen', date: '2026-02-30', slot: '10-11' }, now)?.message).toBe('Ongeldige datum.')
  })
  it('vraagt eerst een datum en dan een tijdslot', () => {
    expect(checkTiming({ method: 'bezorgen' }, now)?.field).toBe('date')
    expect(checkTiming({ method: 'bezorgen', date: '2026-12-01' }, now)?.field).toBe('slot')
  })
  it('alle slots zijn vrij op een latere dag', () => {
    expect(available('bezorgen', '2026-11-30', now)).toEqual(['09-12', '12-15', '15-18'])
    expect(available('afhalen', '2026-11-30', now)).toHaveLength(9)
  })
})

describe('last minute (zelfde dag)', () => {
  it('is last minute bij bezorgen vandaag, niet bij afhalen of morgen', () => {
    const now = bxl('2026-11-29T10:00:00')
    expect(isLastMinute('bezorgen', '2026-11-29', now)).toBe(true)
    expect(isLastMinute('afhalen', '2026-11-29', now)).toBe(false)
    expect(isLastMinute('bezorgen', '2026-11-30', now)).toBe(false)
  })
  it('om 10:30 zijn alleen slots vanaf 11:30 haalbaar', () => {
    const now = bxl('2026-11-29T10:30:00')
    expect(available('bezorgen', '2026-11-29', now)).toEqual(['12-15', '15-18'])
    expect(available('afhalen', '2026-11-29', now)).toEqual(['12-13', '13-14', '14-15', '15-16', '16-17'])
  })
  it('bezorgen vandaag kan tot 14:00', () => {
    expect(available('bezorgen', '2026-11-29', bxl('2026-11-29T13:59:00'))).toEqual(['15-18'])
    const late = bxl('2026-11-29T14:00:00')
    expect(available('bezorgen', '2026-11-29', late)).toEqual([])
    expect(checkTiming({ method: 'bezorgen', date: '2026-11-29', slot: '15-18' }, late)?.message).toMatch(/tot 14:00/)
  })
  it('afhalen vandaag kan tot een uur voor het laatste slot', () => {
    expect(available('afhalen', '2026-11-29', bxl('2026-11-29T15:00:00'))).toEqual(['16-17'])
    expect(isDateBookable('afhalen', '2026-11-29', bxl('2026-11-29T15:01:00'))).toBe(false)
  })
  it('weigert een slot dat ondertussen verstreken is (controle bij betalen)', () => {
    const issue = checkTiming({ method: 'afhalen', date: '2026-11-29', slot: '10-11' }, bxl('2026-11-29T10:15:00'))
    expect(issue?.field).toBe('slot')
  })
})

describe('leverzone (±15 km)', () => {
  it.each(['2000', '2018', '2020', '2600', '2610', '2640', '2100', '2050', '9120'])('bezorgt in %s', (pc) => {
    expect(isDeliverablePostcode(pc)).toBe(true)
  })
  it.each(['9000', '1000', '2800', '2300', '2040'])('bezorgt niet in %s', (pc) => {
    expect(isDeliverablePostcode(pc)).toBe(false)
  })
})
