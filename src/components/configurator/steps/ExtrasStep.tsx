import { Minus, Plus } from 'lucide-react'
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

  return (
    <>
      <p className="mb-6 text-nav font-light">Iets zoets of een teddy erbij? Helemaal optioneel.</p>
      <div className="grid gap-8 md:grid-cols-2">
        {GROUPS.map((g) => (
          <fieldset key={g.id}>
            <legend className="font-display text-2xl">{g.title}</legend>
            <ul className="mt-3 divide-y divide-line">
              {(Object.keys(EXTRAS) as ExtraId[])
                .filter((id) => EXTRAS[id].group === g.id)
                .map((id) => {
                  const e = EXTRAS[id]
                  const q = qty(id)
                  return (
                    <li key={id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="text-pill">
                        {e.label}
                        <span className="block text-label text-ink-muted">{formatEuro(e.price)}</span>
                      </span>
                      <span className="flex items-center gap-1" role="group" aria-label={e.label}>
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
