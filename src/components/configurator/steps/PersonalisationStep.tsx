import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatEuro } from '@/lib/format'
import { personalisationSchema } from '@/shared/bouquet'
import { LETTER_MIN_ROSES, PERSONALISATION_PRICES } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import type { Issues } from '../steps'
import { FieldError, PillToggle } from '../ui/Pills'

type FormIn = z.input<typeof personalisationSchema>
type Key = 'letter' | 'names' | 'ribbon'

const clean = (v?: string) => (v?.trim() ? v.trim() : undefined)

/** Live lintpreview — zoals in het design: wit paneel, terracotta lijnen, script in rozenrood. */
function RibbonPreview({ text }: { text?: string }) {
  return (
    <div className="rounded-panel bg-white px-5 py-6 shadow-panel lg:px-[30px]">
      <div className="border-y border-terracotta px-3 py-3.5 text-center font-script" aria-hidden="true">
        <span className={text ? 'text-[clamp(2rem,5vw,2.875rem)] leading-tight text-rose-700' : 'text-3xl text-ink-muted/60'}>
          {text || 'Voor altijd ja, Sofie'}
        </span>
      </div>
    </div>
  )
}

export function PersonalisationStep({ issues, showErrors }: { issues: Issues; showErrors: boolean }) {
  const p = useBouquetStore((s) => s.bouquet.personalisation)
  const count = useBouquetStore((s) => s.bouquet.count)
  const setPersonalisation = useBouquetStore((s) => s.setPersonalisation)
  const [open, setOpen] = useState<Record<Key, boolean>>({ letter: !!p.letter, names: !!(p.names || p.date), ribbon: !!p.ribbon })

  const form = useForm<FormIn>({
    resolver: zodResolver(personalisationSchema),
    mode: 'onChange',
    defaultValues: { letter: p.letter ?? '', names: p.names ?? '', date: p.date ?? '', ribbon: p.ribbon ?? '' },
  })
  const { register, formState, setValue, control, subscribe } = form
  const ribbon = useWatch({ control, name: 'ribbon' })

  // Formulier → boeket (getrimd; leeg = niet ingevuld)
  useEffect(() => {
    return subscribe({
      formState: { values: true },
      callback: ({ values: v }) =>
        setPersonalisation({
          letter: clean(v.letter)?.toUpperCase(),
          names: clean(v.names),
          date: clean(v.date),
          ribbon: clean(v.ribbon),
        }),
    })
  }, [subscribe, setPersonalisation])

  const toggle = (key: Key, on: boolean) => {
    setOpen((o) => ({ ...o, [key]: on }))
    if (!on) {
      if (key === 'names') {
        setValue('names', '')
        setValue('date', '')
      } else setValue(key, '')
    }
  }

  const err = (k: string) => formState.errors[k as keyof FormIn]?.message ?? (showErrors ? issues[k] : undefined)
  const letterBlocked = count < LETTER_MIN_ROSES

  return (
    <>
      <div role="group" aria-label="Personalisatie" className="flex flex-wrap gap-2.5">
        <PillToggle
          pressed={open.letter}
          onPressedChange={(on) => toggle('letter', on)}
          disabled={letterBlocked && !open.letter}
          describedBy={letterBlocked ? 'letter-uitleg' : undefined}
        >
          Letter in rozen
        </PillToggle>
        <PillToggle pressed={open.names} onPressedChange={(on) => toggle('names', on)}>
          Naam + datum
        </PillToggle>
        <PillToggle pressed={open.ribbon} onPressedChange={(on) => toggle('ribbon', on)}>
          Tekst op lint
        </PillToggle>
      </div>
      {letterBlocked && (
        <p id="letter-uitleg" className="mt-3 text-label text-ink-muted">
          Letter in rozen kan vanaf {LETTER_MIN_ROSES} rozen.
        </p>
      )}

      <div className="mt-7 grid gap-7">
        {open.letter && (
          <div>
            <Label htmlFor="p-letter">Welke letter?</Label>
            <Input
              id="p-letter"
              maxLength={1}
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="S"
              aria-invalid={!!err('letter')}
              aria-describedby="p-letter-err"
              className="mt-2 h-16 w-20 text-center font-display text-4xl uppercase"
              {...register('letter')}
            />
            <FieldError id="p-letter-err">{err('letter')}</FieldError>
            <p className="mt-2 text-label text-ink-muted">Gevormd met rozen in je tweede kleur.</p>
          </div>
        )}

        {open.names && (
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div>
              <Label htmlFor="p-names">Namen</Label>
              <Input
                id="p-names"
                placeholder="Jakub & Narjiss"
                maxLength={40}
                aria-invalid={!!err('names')}
                aria-describedby="p-names-err"
                className="mt-2 h-12"
                {...register('names')}
              />
              <FieldError id="p-names-err">{err('names')}</FieldError>
            </div>
            <div>
              <Label htmlFor="p-date">Datum</Label>
              <Input
                id="p-date"
                placeholder="28.11.2026"
                maxLength={20}
                inputMode="numeric"
                aria-invalid={!!err('date')}
                aria-describedby="p-date-err"
                className="mt-2 h-12 sm:w-40"
                {...register('date')}
              />
              <FieldError id="p-date-err">{err('date')}</FieldError>
            </div>
            <p className="text-label text-ink-muted sm:col-span-2">In sierlijk schrift op het boeket. Kijk maar in het voorbeeld.</p>
          </div>
        )}

        {open.ribbon && (
          <div>
            <Label htmlFor="p-ribbon">
              Tekst op het lint <span className="font-light text-ink-muted">(+ {formatEuro(PERSONALISATION_PRICES.ribbon)})</span>
            </Label>
            <Input
              id="p-ribbon"
              placeholder="Voor altijd ja, Sofie"
              maxLength={40}
              aria-invalid={!!err('ribbon')}
              aria-describedby="p-ribbon-err p-ribbon-count"
              className="mt-2 h-12"
              {...register('ribbon')}
            />
            <div className="mt-1 flex justify-between">
              <FieldError id="p-ribbon-err">{err('ribbon')}</FieldError>
              <span id="p-ribbon-count" className="ml-auto text-label text-ink-muted">
                {(ribbon ?? '').length}/40
              </span>
            </div>
            <div className="mt-4">
              <RibbonPreview text={clean(ribbon)} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
