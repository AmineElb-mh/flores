import { FINISHES, type FinishId } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import { PillRadio } from '../ui/Pills'

const SHORT: Record<FinishId, string> = {
  gipskruid: 'Gipskruid-rand',
  'folie-wit': 'Folie wit',
  'folie-zwart': 'Folie zwart',
  'folie-parels': 'Met parels',
  basket: 'Basket',
}

export function FinishStep() {
  const finish = useBouquetStore((s) => s.bouquet.finish)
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
        {finish === 'gipskruid' && 'Een wolk gipskruid rond de rozen, op witte tule.'}
        {finish === 'folie-wit' && 'Ingepakt in zachte witte folie.'}
        {finish === 'folie-zwart' && 'Ingepakt in diepzwarte folie. Rood komt nooit beter uit.'}
        {finish === 'folie-parels' && 'Doorschijnende folie, afgewerkt met parels.'}
        {finish === 'basket' && 'Gebonden in een gevlochten mand.'}
      </p>
    </>
  )
}
