import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Rose } from '@/components/roses/RoseCluster'
import { cn } from '@/lib/utils'
import { COLORS, type ColorId } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import type { Issues } from '../steps'
import { FieldError } from '../ui/Pills'

const ALL = Object.keys(COLORS) as ColorId[]

/** Een van de twee kleurvakken: toont de gekozen kleur en laat zien welk vak je nu invult. */
function Slot({
  n,
  color,
  active,
  onSelect,
  onRemove,
}: {
  n: 1 | 2
  color?: ColorId
  active: boolean
  onSelect: () => void
  onRemove?: () => void
}) {
  return (
    <div
      className={cn(
        'relative flex min-h-16 items-center rounded-full border transition-colors',
        active ? 'border-rose-700 bg-white shadow-float ring-2 ring-rose-700/25' : 'border-line',
        !color && !active && 'border-dashed',
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full py-2 pr-2 pl-3 text-left"
      >
        {color ? (
          <Rose color={color} className="size-10 shrink-0" />
        ) : (
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-dashed border-ink-muted text-ink-muted">
            <Plus className="size-4" aria-hidden="true" />
          </span>
        )}
        <span className="min-w-0 leading-tight">
          <span className="block text-label tracking-label whitespace-nowrap text-ink-muted uppercase">Kleur {n}</span>
          <span className="block truncate text-pill font-medium">
            {color ? COLORS[color].label : active ? 'Kies hieronder' : 'Toevoegen'}
          </span>
        </span>
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Kleur ${n} verwijderen`}
          className="absolute -top-2 -right-1 grid size-7 place-items-center rounded-full border border-line bg-white text-ink-muted shadow-sm hover:text-ink"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

/**
 * Kleur kiezen in twee vaste vakken: eerst kleur 1, dan (optioneel) kleur 2. Eén kleurenrij onder de vakken; je tikt
 * een kleur om het actieve vak te vullen. Alles staat in beeld, er hoeft niets weggeklikt te worden.
 */
export function ColorStep({ issues, showErrors }: { issues: Issues; showErrors: boolean }) {
  const colors = useBouquetStore((s) => s.bouquet.colors)
  const setColors = useBouquetStore((s) => s.setColors)
  const [a, b] = colors
  // Welk vak wordt nu ingevuld (1 = index 0, 2 = index 1)
  const [active, setActive] = useState<0 | 1>(0)
  // Is het tweede vak open voor invulling? (alleen relevant zolang er nog geen tweede kleur is)
  const slot = b || active === 1 ? active : 0

  const pick = (c: ColorId) => {
    if (slot === 0) setColors(b ? [c, b] : [c])
    else setColors([a, c])
  }
  const other = slot === 0 ? b : a

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <Slot n={1} color={a} active={slot === 0} onSelect={() => setActive(0)} />
        <Slot
          n={2}
          color={b}
          active={slot === 1}
          onSelect={() => setActive(1)}
          onRemove={
            b
              ? () => {
                  setColors([a])
                  setActive(0)
                }
              : undefined
          }
        />
      </div>

      <p id="kleur-uitleg" className="mt-3 mb-3 text-nav font-light text-ink-muted" aria-live="polite">
        {slot === 0
          ? b
            ? 'Kies een andere kleur 1.'
            : 'Kies de kleur van je rozen. Een tweede kleur is optioneel.'
          : b
            ? 'Kies een andere kleur 2, of verwijder hem met het kruisje.'
            : 'Kies kleur 2. We mengen ze gelijkmatig door het boeket.'}
      </p>

      <div role="group" aria-label={`Kies kleur ${slot + 1}`} aria-describedby="kleur-uitleg" className="grid grid-cols-5 gap-2">
        {ALL.map((c) => {
          const selected = colors[slot] === c
          const taken = c === other
          return (
            <button
              key={c}
              type="button"
              onClick={() => pick(c)}
              disabled={taken}
              aria-pressed={selected}
              aria-label={taken ? `${COLORS[c].label} (al gekozen als kleur ${slot === 0 ? 2 : 1})` : COLORS[c].label}
              className={cn(
                'flex flex-col items-center gap-1 rounded-2xl p-1.5 transition-[transform,background-color] active:scale-95 disabled:opacity-35',
                selected ? 'bg-rose-700/10 ring-2 ring-rose-700' : 'hover:bg-gypsophila',
              )}
            >
              <Rose color={c} className="size-12 lg:size-14" />
              <span className="text-label">{COLORS[c].label}</span>
            </button>
          )
        })}
      </div>
      {showErrors && <FieldError>{issues.colors}</FieldError>}
    </>
  )
}
