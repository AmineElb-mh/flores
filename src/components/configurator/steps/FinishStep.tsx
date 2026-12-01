import { formatEuro } from '@/lib/format'
import { FINISHES, GYPSOPHILA, type FinishId } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import { PillRadio, PillToggle } from '../ui/Pills'

const SHORT: Record<FinishId, string> = {
  'folie-wit': 'Folie wit',
  'folie-zwart': 'Folie zwart',
}

export function FinishStep() {
  const finish = useBouquetStore((s) => s.bouquet.finish)
  const gypsophila = useBouquetStore((s) => s.bouquet.gypsophila)
  const update = useBouquetStore((s) => s.update)
  return (
    <>
      <PillRadio
        label="Afwerking"
        value={finish}
        onChange={(finish) => update({ finish })}
        options={(Object.keys(FINISHES) as FinishId[]).map((f) => ({ value: f, label: SHORT[f], ariaLabel: FINISHES[f].label }))}
      />
      <p className="mt-5 text-nav font-light text-ink-muted">
        {finish === 'folie-wit' && 'Ingepakt in zachte witte folie.'}
        {finish === 'folie-zwart' && 'Ingepakt in diepzwarte folie. Rood komt nooit beter uit.'}
      </p>
      <div role="group" aria-label="Extra" className="mt-6 flex flex-wrap gap-2.5">
        <PillToggle pressed={gypsophila} onPressedChange={(on) => update({ gypsophila: on })}>
          {GYPSOPHILA.label} + {formatEuro(GYPSOPHILA.price)}
        </PillToggle>
      </div>
      <p className="mt-3 text-label text-ink-muted">Een wolk gipskruid rond de rozen. Optioneel, niet inbegrepen.</p>
    </>
  )
}
