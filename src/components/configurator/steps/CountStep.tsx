import { formatEuro } from '@/lib/format'
import { LETTER_MIN_ROSES, ROSE_TIERS, type RoseCount } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import { PillRadio } from '../ui/Pills'

export function CountStep() {
  const count = useBouquetStore((s) => s.bouquet.count)
  const letter = useBouquetStore((s) => s.bouquet.personalisation.letter)
  const setCount = useBouquetStore((s) => s.setCount)
  return (
    <>
      <PillRadio
        label="Aantal rozen"
        // Mobiel 4 + 3, gelijk verdeeld over de breedte; vanaf sm weer in één rij
        className="grid grid-cols-12 sm:flex sm:flex-wrap"
        itemClassName={(i) => `${i < 4 ? 'col-span-3' : 'col-span-4'} justify-center px-1 sm:px-5 lg:px-[30px]`}
        value={String(count)}
        onChange={(v) => setCount(Number(v) as RoseCount)}
        options={ROSE_TIERS.map((t) => ({
          value: String(t.count),
          label: t.count,
          ariaLabel: `${t.count} rozen, ${formatEuro(t.price)}`,
        }))}
      />
      <p className="mt-5 text-nav font-light text-ink-muted">
        Van tien rozen die fluisteren tot honderdvijftig die het uitschreeuwen.
      </p>
      {letter && count < LETTER_MIN_ROSES && (
        <p className="mt-3 text-nav text-destructive">
          Je koos een letter in rozen. Die kan vanaf {LETTER_MIN_ROSES} rozen.
        </p>
      )}
    </>
  )
}
