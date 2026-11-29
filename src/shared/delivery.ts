/**
 * Leverlogica — gedeeld door configurator (client) en API (server, fase 6).
 * Alle tijden in Europe/Brussels; `now` is altijd een parameter zodat alles testbaar is.
 *
 * Regels:
 * - geen datum in het verleden, maximaal 90 dagen vooruit
 * - bezorgen in vaste tijdsloten; afhalen per uur tussen 08:00 en 17:00 (klant)
 * - een slot moet minstens 60 min na "nu" beginnen (voorbereidingstijd)
 * - last minute = bezorgen op dezelfde dag, bestellen kan tot 14:00
 * - bezorgen alleen binnen ±15 km rond de winkel (postcodelijst)
 *
 * [AANNAME] tijdsloten, 60 min voorbereiding, cut-off 14:00 — bevestigen bij FLORES.
 */
import type { DeliveryMethod } from './catalog'

export const TIME_ZONE = 'Europe/Brussels'
export const MAX_DAYS_AHEAD = 90
export const LEAD_MINUTES = 60
export const LAST_MINUTE_CUTOFF = 14 * 60 // 14:00

export interface Slot {
  id: string
  label: string
  /** Minuten na middernacht (Brusselse tijd). */
  start: number
  end: number
}

const slot = (from: number, to: number): Slot => {
  const hh = (h: number) => String(h).padStart(2, '0')
  return { id: `${hh(from)}-${hh(to)}`, label: `${hh(from)}:00–${hh(to)}:00`, start: from * 60, end: to * 60 }
}

export const SLOTS: Record<DeliveryMethod, Slot[]> = {
  bezorgen: [slot(9, 12), slot(12, 15), slot(15, 18)],
  afhalen: Array.from({ length: 9 }, (_, i) => slot(8 + i, 9 + i)), // 08–09 … 16–17
}

export const SLOT_IDS = [...new Set(Object.values(SLOTS).flatMap((s) => s.map((x) => x.id)))] as [string, ...string[]]

/* ------------------------------------------------------------------ tijd */

const fmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Huidige datum (YYYY-MM-DD) en minuten na middernacht in Brussel. */
export function brusselsNow(now: Date): { date: string; minutes: number } {
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]))
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) }
}

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isValidISODate(s: string): boolean {
  if (!ISO_DATE.test(s)) return false
  const d = new Date(`${s}T12:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

/** Kalenderrekenen op datums (DST-veilig, via 12:00 UTC). */
export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function bookingWindow(now: Date) {
  const today = brusselsNow(now).date
  return { first: today, last: addDays(today, MAX_DAYS_AHEAD) }
}

/* ------------------------------------------------------------------ slots */

export interface SlotAvailability {
  slot: Slot
  available: boolean
  reason?: string
}

export function isLastMinute(method: DeliveryMethod, date: string | undefined, now: Date): boolean {
  return method === 'bezorgen' && !!date && date === brusselsNow(now).date
}

export function slotsFor(method: DeliveryMethod, date: string, now: Date): SlotAvailability[] {
  const { date: today, minutes } = brusselsNow(now)
  const { last } = bookingWindow(now)
  return SLOTS[method].map((s) => {
    if (!isValidISODate(date) || date < today || date > last) return { slot: s, available: false, reason: 'Datum niet beschikbaar' }
    if (date > today) return { slot: s, available: true }
    // Vandaag
    if (method === 'bezorgen' && minutes >= LAST_MINUTE_CUTOFF)
      return { slot: s, available: false, reason: 'Last minute bestellen kan tot 14:00' }
    if (s.start < minutes + LEAD_MINUTES) return { slot: s, available: false, reason: 'Niet meer haalbaar vandaag' }
    return { slot: s, available: true }
  })
}

/** Is er op deze datum nog minstens één slot vrij? (voor de kalender) */
export function isDateBookable(method: DeliveryMethod, date: string, now: Date): boolean {
  return slotsFor(method, date, now).some((s) => s.available)
}

export interface TimingIssue {
  field: 'date' | 'slot'
  message: string
}

/** Controle bij toevoegen aan winkelwagen én opnieuw op de server bij het betalen. */
export function checkTiming(
  d: { method: DeliveryMethod; date?: string; slot?: string },
  now: Date,
): TimingIssue | null {
  if (!d.date) return { field: 'date', message: 'Kies een datum.' }
  if (!isValidISODate(d.date)) return { field: 'date', message: 'Ongeldige datum.' }
  const { first, last } = bookingWindow(now)
  if (d.date < first) return { field: 'date', message: 'Deze datum ligt in het verleden.' }
  if (d.date > last) return { field: 'date', message: `Je kan maximaal ${MAX_DAYS_AHEAD} dagen vooruit bestellen.` }
  if (!d.slot) return { field: 'slot', message: 'Kies een tijdslot.' }
  const match = slotsFor(d.method, d.date, now).find((s) => s.slot.id === d.slot)
  if (!match) return { field: 'slot', message: 'Kies een geldig tijdslot.' }
  if (!match.available) return { field: 'slot', message: `${match.reason ?? 'Niet beschikbaar'}. Kies een ander tijdslot.` }
  return null
}

/* ------------------------------------------------------------------ zones */

/**
 * Postcodes binnen ±15 km van De Bosschaertstraat 174 (2020 Antwerpen).
 * [AANNAME] Benadering op basis van afstand tot het centrum van de deelgemeente;
 * door FLORES te bevestigen. Fase 6 kan dit vervangen door een exacte afstandscontrole.
 */
export const DELIVERY_POSTCODES = new Set([
  // Antwerpen-stad en districten
  '2000', '2018', '2020', '2030', '2050', '2060', '2100', '2140', '2170', '2180', '2600', '2610', '2660',
  // Rand
  '2070', '2110', '2150', '2160', '2520', '2530', '2531', '2540', '2547', '2550', '2620', '2627', '2630',
  '2640', '2650', '2845', '2850', '2900', '2930', '2970', '9120', '9150',
])

export const isDeliverablePostcode = (pc: string) => DELIVERY_POSTCODES.has(pc.trim())
