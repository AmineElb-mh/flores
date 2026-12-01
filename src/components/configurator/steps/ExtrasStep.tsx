import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { formatEuro } from '@/lib/format'
import { EXTRAS, type ExtraId } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'

const GROUPS = [
  { id: 'sweets', title: 'Sweets' },
  { id: 'extras', title: 'Extra’s' },
] as const

export function ExtrasStep() {
  const extras = useBouquetStore((s) => s.bouquet.extras)
  const setExtra = useBouquetStore((s) => s.setExtra)
  const qty = (id: ExtraId) => extras.find((e) => e.id === id)?.qty ?? 0
  // Mobiel: één groep tegelijk (past op het scherm zonder te scrollen); desktop: beide naast elkaar
  const [tab, setTab] = useState<(typeof GROUPS)[number]['id']>('sweets')
  const count = (group: string) =>
    extras.filter((e) => EXTRAS[e.id].group === group).reduce((sum, e) => sum + e.qty, 0)

  return (
    <>
      <p className="mb-3 text-nav font-light lg:mb-6">Iets zoets of een teddy erbij? Helemaal optioneel.</p>
      <div role="group" aria-label="Soort extra" className="mb-3 flex gap-2 md:hidden">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setTab(g.id)}
            aria-pressed={tab === g.id}
            className={cn(
              'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border px-4 text-pill font-medium',
              tab === g.id ? 'border-rose-700 bg-rose-700 text-white' : 'border-ink',
            )}
          >
            {g.title}
            {count(g.id) > 0 && (
              <span className={cn('grid size-5 place-items-center rounded-full text-[11px]', tab === g.id ? 'bg-white text-rose-700' : 'bg-rose-700 text-white')}>
                {count(g.id)}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 md:gap-8">
        {GROUPS.map((g) => (
          <fieldset key={g.id} className={cn(tab !== g.id && 'hidden md:block')}>
            <legend className="font-display text-xl max-md:sr-only md:text-2xl">{g.title}</legend>
            {/* Mobiel: twee kaartjes naast elkaar (korter dan een lange lijst); desktop: lijst */}
            <ul className="mt-2 grid grid-cols-2 gap-2 md:mt-3 md:block md:divide-y md:divide-line">
              {(Object.keys(EXTRAS) as ExtraId[])
                .filter((id) => EXTRAS[id].group === g.id)
                .map((id) => {
                  const e = EXTRAS[id]
                  const q = qty(id)
                  return (
                    <li key={id} className="flex flex-col justify-between gap-2 rounded-2xl border border-line p-2.5 md:flex-row md:items-center md:gap-3 md:rounded-none md:border-0 md:p-0 md:py-2.5">
                      <span className="text-nav leading-tight md:text-pill">
                        {e.label}
                        <span className="block text-label text-ink-muted">{formatEuro(e.price)}</span>
                      </span>
                      <span className="flex items-center justify-between gap-1 md:justify-end" role="group" aria-label={e.label}>
                        <button
                          type="button"
                          onClick={() => setExtra(id, q - 1)}
                          disabled={q === 0}
                          aria-label={`Eén ${e.label} minder`}
                          className="grid size-10 place-items-center rounded-full border border-ink disabled:border-line disabled:text-line"
                        >
                          <Minus className="size-4" aria-hidden="true" />
                        </button>
                        <output aria-live="polite" aria-label={`${q} × ${e.label}`} className="w-8 text-center font-display text-xl">
                          {q}
                        </output>
                        <button
                          type="button"
                          onClick={() => setExtra(id, q + 1)}
                          disabled={q >= e.max}
                          aria-label={`Eén ${e.label} meer`}
                          className="grid size-10 place-items-center rounded-full border border-ink disabled:border-line disabled:text-line"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </button>
                      </span>
                    </li>
                  )
                })}
            </ul>
          </fieldset>
        ))}
      </div>
    </>
  )
}
