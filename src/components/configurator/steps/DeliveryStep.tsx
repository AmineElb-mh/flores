import { zodResolver } from '@hookform/resolvers/zod'
import { MapPin } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { nlBE } from 'react-day-picker/locale'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { site } from '@/config/site'
import { addressSchema, EMPTY_ADDRESS } from '@/shared/bouquet'
import { DELIVERY } from '@/shared/catalog'
import { bookingWindow, brusselsNow, isDateBookable, LAST_MINUTE_CUTOFF, slotsFor } from '@/shared/delivery'
import { formatEuro } from '@/lib/format'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useBouquetStore } from '@/stores/bouquetStore'
import type { Issues } from '../steps'
import { FieldError, PillRadio } from '../ui/Pills'

type AddressIn = z.input<typeof addressSchema>

/** Kalenderdag (lokale middernacht) ↔ YYYY-MM-DD */
const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const ADDRESS_FIELDS: { name: keyof AddressIn; label: string; autoComplete: string; optional?: boolean; className?: string; inputMode?: 'numeric' | 'tel' }[] = [
  { name: 'recipientName', label: 'Naam ontvanger', autoComplete: 'name', className: 'sm:col-span-2' },
  { name: 'street', label: 'Straat en huisnummer', autoComplete: 'street-address', className: 'sm:col-span-2' },
  { name: 'postalCode', label: 'Postcode', autoComplete: 'postal-code', inputMode: 'numeric' },
  { name: 'city', label: 'Gemeente', autoComplete: 'address-level2' },
  { name: 'phone', label: 'Telefoon', autoComplete: 'tel', optional: true, inputMode: 'tel' },
]

function AddressForm({ issues, showErrors }: { issues: Issues; showErrors: boolean }) {
  const address = useBouquetStore((s) => s.bouquet.delivery.address)
  const setAddress = useBouquetStore((s) => s.setAddress)
  const { register, subscribe, formState, trigger } = useForm<AddressIn>({
    resolver: zodResolver(addressSchema),
    mode: 'onTouched',
    defaultValues: { ...EMPTY_ADDRESS, ...address },
  })

  useEffect(() => {
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => setAddress(Object.fromEntries(Object.entries(values).map(([k, val]) => [k, val ?? '']))),
    })
  }, [subscribe, setAddress])

  // Na een poging om verder te gaan: alle velden tonen hun fout
  useEffect(() => {
    if (showErrors) void trigger()
  }, [showErrors, trigger])

  const err = (k: keyof AddressIn) => formState.errors[k]?.message ?? (showErrors ? issues[`address.${k}`] : undefined)

  return (
    <fieldset className="mt-5 lg:mt-4">
      <legend className="font-display text-xl lg:text-2xl">Waar mag het naartoe?</legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {ADDRESS_FIELDS.map((f) => (
          <div key={f.name} className={f.className}>
            <Label htmlFor={`a-${f.name}`}>
              {f.label} {f.optional && <span className="font-light text-ink-muted">(optioneel)</span>}
            </Label>
            <Input
              id={`a-${f.name}`}
              autoComplete={f.autoComplete}
              inputMode={f.inputMode}
              aria-invalid={!!err(f.name)}
              aria-describedby={`a-${f.name}-err`}
              className="mt-1.5 h-11 lg:h-10"
              {...register(f.name)}
            />
            <FieldError id={`a-${f.name}-err`}>{err(f.name)}</FieldError>
          </div>
        ))}
        <div>
          <Label htmlFor="a-note">
            Opmerking <span className="font-light text-ink-muted">(optioneel)</span>
          </Label>
          <Input id="a-note" placeholder="Bv. bel aan bij de buren" className="mt-1.5 h-11 lg:h-10" {...register('note')} />
        </div>
      </div>
      <p className="mt-3 text-label text-ink-muted">We bezorgen tot {site.deliveryRadiusKm} km rond Antwerpen.</p>
    </fieldset>
  )
}

export function DeliveryStep({ issues, showErrors, now }: { issues: Issues; showErrors: boolean; now: Date }) {
  const delivery = useBouquetStore((s) => s.bouquet.delivery)
  const setMethod = useBouquetStore((s) => s.setDeliveryMethod)
  const setDelivery = useBouquetStore((s) => s.setDelivery)

  const today = brusselsNow(now).date
  const { first, last } = bookingWindow(now)
  const lastMinutePossible = isDateBookable('bezorgen', today, now)
  const isLastMinute = delivery.method === 'bezorgen' && delivery.date === today
  const mode = delivery.method === 'afhalen' ? 'afhalen' : isLastMinute ? 'last-minute' : 'bezorgen'

  const choose = (v: string) => {
    if (v === 'afhalen') return setMethod('afhalen')
    setMethod('bezorgen')
    if (v === 'last-minute') setDelivery({ date: today, slot: undefined })
    else if (delivery.date === today) setDelivery({ date: undefined, slot: undefined })
  }

  // Na het kiezen van een datum schuift het tijdslot in beeld (op mobiel lag het anders onder de vouw / onder de balk)
  const slotRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const previousDate = useRef(delivery.date)
  useEffect(() => {
    if (delivery.date && delivery.date !== previousDate.current) {
      const frame = requestAnimationFrame(() =>
        slotRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }),
      )
      previousDate.current = delivery.date
      return () => cancelAnimationFrame(frame)
    }
    previousDate.current = delivery.date
  }, [delivery.date, reduced])

  const slots = delivery.date ? slotsFor(delivery.method, delivery.date, now) : []
  const cutoff = `${String(LAST_MINUTE_CUTOFF / 60).padStart(2, '0')}:00`

  return (
    <>
      <PillRadio
        label="Levering"
        value={mode}
        onChange={choose}
        options={[
          { value: 'afhalen', label: 'Afhalen in de winkel' },
          { value: 'bezorgen', label: `Bezorgen · ${formatEuro(DELIVERY.bezorgen.price)}` },
          {
            value: 'last-minute',
            label: 'Last minute',
            disabled: !lastMinutePossible,
            ariaLabel: lastMinutePossible ? 'Last minute: vandaag bezorgd' : `Last minute kan vandaag tot ${cutoff}`,
          },
        ]}
      />
      <p className="mt-3 text-label text-ink-muted">
        {mode === 'last-minute' && `Vandaag nog bezorgd. Bestellen kan tot ${cutoff}.`}
        {mode === 'bezorgen' && (lastMinutePossible ? 'Liever vandaag nog? Kies last minute.' : `Last minute bestellen kan tot ${cutoff}.`)}
        {mode === 'afhalen' && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden="true" /> {site.address.street}, {site.address.postalCode} {site.address.city} ·{' '}
            {site.pickupHours.days.toLowerCase()} {site.pickupHours.open}–{site.pickupHours.close}
          </span>
        )}
      </p>

      <div className={cn('mt-4 grid gap-4 lg:mt-6 lg:gap-8', mode !== 'last-minute' && 'lg:grid-cols-[auto_1fr]')}>
        {mode !== 'last-minute' && (
          <div>
            <p id="datum-label" className="font-display text-xl lg:text-2xl">
              {mode === 'afhalen' ? 'Wanneer haal je het op?' : 'Wanneer bezorgen we?'}
            </p>
            <Calendar
              mode="single"
              locale={nlBE}
              weekStartsOn={1}
              aria-labelledby="datum-label"
              selected={delivery.date ? fromISO(delivery.date) : undefined}
              onSelect={(d) => d && setDelivery({ date: toISO(d), slot: undefined })}
              startMonth={fromISO(first)}
              endMonth={fromISO(last)}
              disabled={(d) => {
                const iso = toISO(d)
                return iso < first || iso > last || !isDateBookable(delivery.method, iso, now)
              }}
              className="mt-2 rounded-panel bg-white p-2 shadow-panel [--cell-size:--spacing(9)] lg:[--cell-size:--spacing(8)]"
            />
            {showErrors && <FieldError>{issues.date}</FieldError>}
          </div>
        )}

        <div>
          {/* scroll-mb: houd ruimte vrij boven de vaste balk onderaan (mobiel) */}
          <div ref={slotRef} className="scroll-mb-28 lg:scroll-mb-4">
          <p id="slot-label" className="font-display text-xl lg:text-2xl">
            Tijdslot
          </p>
          {delivery.date ? (
            <PillRadio
              label="Tijdslot"
              value={delivery.slot}
              onChange={(slot) => setDelivery({ slot })}
              className="mt-3"
              options={slots.map(({ slot, available, reason }) => ({
                value: slot.id,
                label: slot.label,
                disabled: !available,
                ariaLabel: available ? slot.label : `${slot.label}, ${reason?.toLowerCase()}`,
              }))}
            />
          ) : (
            <p className="mt-3 text-nav font-light text-ink-muted">Kies eerst een datum.</p>
          )}
          {showErrors && <FieldError>{issues.slot}</FieldError>}
          </div>
          {delivery.method === 'bezorgen' && <AddressForm issues={issues} showErrors={showErrors} />}
        </div>
      </div>
    </>
  )
}
