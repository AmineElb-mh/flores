import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatEuro } from '@/lib/format'
import { personalisationSchema, ribbonStyle } from '@/shared/bouquet'
import {
  DEFAULT_RIBBON_INK,
  LETTER_MIN_ROSES,
  PERSONALISATION_PRICE,
  RIBBON_COLORS,
  RIBBON_INK_CONFLICTS,
  RIBBON_INKS,
  type RibbonColor,
  type RibbonInk,
} from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import type { Issues } from '../steps'
import { FieldError, PillRadio, PillToggle } from '../ui/Pills'

type FormIn = z.input<typeof personalisationSchema>
type Key = 'letter' | 'names' | 'ribbon'

/** Vandaag (lokaal) als jjjj-mm-dd, voor het min-attribuut van de datumkiezer. */
const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const clean = (v?: string) => (v?.trim() ? v.trim() : undefined)

const RIBBON_BG: Record<RibbonColor, string> = { wit: '#f7f4ee', zwart: '#141414', roze: '#f2b8c6' }

const INK_STYLE: Record<RibbonInk, React.CSSProperties> = {
  goud: {
    backgroundImage: 'linear-gradient(180deg, #a87a22 0%, #e9cd7a 50%, #a87a22 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  },
  wit: { color: '#f6f3ec' },
  zwart: { color: '#141414' },
}

/**
 * Live lintpreview: het lint in de gekozen kleur met de gekozen tekstkleur, over een bed van rozen
 * (zo ligt het ook op het boeket; een wit lint zou op een witte achtergrond onzichtbaar zijn).
 */
function RibbonPreview({ text, color, ink }: { text?: string; color: RibbonColor; ink: RibbonInk }) {
  return (
    <div
      className="overflow-hidden rounded-panel px-0 py-4 shadow-panel"
      style={{ backgroundImage: 'radial-gradient(circle at 30% 30%, #a8112a 0 25%, #8b0a1a 26% 60%, #6e0713 61%)' }}
      aria-hidden="true"
    >
      <div
        className="-rotate-2 px-3 py-2 text-center font-script shadow-md"
        style={{ backgroundColor: RIBBON_BG[color] }}
      >
        <span className="text-[clamp(1.75rem,4vw,2.5rem)] leading-tight" style={INK_STYLE[ink]}>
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
  const style = ribbonStyle(p)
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

  /** Wist de velden van de opgegeven personalisaties (inclusief de lintopmaak). */
  const clear = (keys: Key[]) => {
    for (const key of keys) {
      if (key === 'names') {
        setValue('names', '')
        setValue('date', '')
      } else setValue(key, '')
      if (key === 'ribbon') setPersonalisation({ ribbonColor: undefined, ribbonInk: undefined })
    }
  }

  // Maximaal één personalisatie tegelijk: een nieuwe keuze vervangt de vorige
  const choose = (key: Key, on: boolean) => {
    const others = (['letter', 'names', 'ribbon'] as Key[]).filter((k) => k !== key)
    clear(on ? others : [key])
    setOpen({ letter: false, names: false, ribbon: false, [key]: on })
  }

  const err = (k: string) => formState.errors[k as keyof FormIn]?.message ?? (showErrors ? issues[k] : undefined)
  const letterBlocked = count < LETTER_MIN_ROSES

  return (
    <>
      <div role="group" aria-label="Personalisatie" className="flex flex-wrap gap-2.5">
        <PillToggle
          pressed={open.letter}
          onPressedChange={(on) => choose('letter', on)}
          disabled={letterBlocked && !open.letter}
          describedBy={letterBlocked ? 'letter-uitleg' : undefined}
        >
          Bloemenletter
        </PillToggle>
        <PillToggle pressed={open.names} onPressedChange={(on) => choose('names', on)}>
          Sluier
        </PillToggle>
        <PillToggle pressed={open.ribbon} onPressedChange={(on) => choose('ribbon', on)}>
          Tekst op lint
        </PillToggle>
      </div>
      <p className="mt-3 text-label text-ink-muted">
        Kies één personalisatie: {formatEuro(PERSONALISATION_PRICE)} extra.
        {letterBlocked && <span id="letter-uitleg"> Een bloemenletter kan vanaf {LETTER_MIN_ROSES} rozen.</span>}
      </p>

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
            <p className="mt-2 text-label text-ink-muted">Een letter van witte gipskruid-bloemetjes, gelegd op je boeket.</p>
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
                autoComplete="off"
                autoCapitalize="words"
                enterKeyHint="next"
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
                type="date"
                min={todayISO()}
                aria-invalid={!!err('date')}
                aria-describedby="p-date-err"
                className="mt-2 h-12 sm:w-40"
                {...register('date')}
              />
              <FieldError id="p-date-err">{err('date')}</FieldError>
            </div>
            <p className="text-label text-ink-muted sm:col-span-2">Namen en datum in sierlijk schrift op een doorzichtige sluier over het boeket. De datum is optioneel.</p>
          </div>
        )}

        {open.ribbon && (
          <div>
            <Label htmlFor="p-ribbon">
              Tekst op het lint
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
            <div className="mt-4 grid gap-3">
              <PillRadio
                label="Kleur van het lint"
                value={style.color}
                onChange={(c) =>
                  setPersonalisation({
                    ribbonColor: c,
                    // Onleesbare combinatie (bv. zwart op zwart): dan naar goud, of de eerste leesbare kleur
                    ribbonInk: RIBBON_INK_CONFLICTS[c].includes(style.ink)
                      ? RIBBON_INK_CONFLICTS[c].includes(DEFAULT_RIBBON_INK)
                        ? (Object.keys(RIBBON_INKS) as RibbonInk[]).find((k) => !RIBBON_INK_CONFLICTS[c].includes(k))
                        : DEFAULT_RIBBON_INK
                      : style.ink,
                  })
                }
                options={(Object.keys(RIBBON_COLORS) as RibbonColor[]).map((c) => ({
                  value: c,
                  label: `Lint ${RIBBON_COLORS[c].label.toLowerCase()}`,
                }))}
                itemClassName={() => 'min-h-11 px-4 py-2 lg:px-5 lg:py-2.5'}
              />
              <PillRadio
                label="Kleur van de tekst"
                value={style.ink}
                onChange={(ribbonInk) => setPersonalisation({ ribbonInk })}
                options={(Object.keys(RIBBON_INKS) as RibbonInk[]).map((k) => ({
                  value: k,
                  label: `Tekst ${RIBBON_INKS[k].label.toLowerCase()}`,
                  disabled: RIBBON_INK_CONFLICTS[style.color].includes(k),
                  ariaLabel: RIBBON_INK_CONFLICTS[style.color].includes(k)
                    ? `Tekst ${RIBBON_INKS[k].label.toLowerCase()}, niet leesbaar op dit lint`
                    : undefined,
                }))}
                itemClassName={() => 'min-h-11 px-4 py-2 lg:px-5 lg:py-2.5'}
              />
              <RibbonPreview text={clean(ribbon)} color={style.color} ink={style.ink} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
