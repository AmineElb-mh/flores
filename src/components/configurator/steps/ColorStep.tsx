import { Rose } from '@/components/roses/RoseCluster'
import { COLORS, type ColorId } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import type { Issues } from '../steps'
import { FieldError, PillRadio } from '../ui/Pills'

const ALL = Object.keys(COLORS) as ColorId[]

const swatch = (c: ColorId) => (
  <>
    <Rose color={c} className="size-6" />
    {COLORS[c].label}
  </>
)

/**
 * Eén kleur of een mix van twee. Eén kleur: tik er één aan. Twee kleuren: kies kleur 1 en kleur 2 los van elkaar,
 * zodat je nooit eerst iets hoeft weg te klikken (de kleur die al in de andere rij staat is uitgeschakeld).
 */
export function ColorStep({ issues, showErrors }: { issues: Issues; showErrors: boolean }) {
  const colors = useBouquetStore((s) => s.bouquet.colors)
  const setColors = useBouquetStore((s) => s.setColors)
  const two = colors.length === 2
  const [a, b] = colors

  const setMode = (mode: 'een' | 'twee') => {
    if (mode === 'een') setColors([a])
    else setColors([a, ALL.find((c) => c !== a)!])
  }
  const options = (taken?: ColorId) => ALL.map((c) => ({ value: c, label: swatch(c), ariaLabel: COLORS[c].label, disabled: c === taken }))

  return (
    <>
      <PillRadio
        label="Aantal kleuren"
        value={two ? 'twee' : 'een'}
        onChange={setMode}
        options={[
          { value: 'een', label: 'Eén kleur' },
          { value: 'twee', label: 'Twee kleuren' },
        ]}
      />
      <div className="mt-6 grid gap-5">
        {two ? (
          <>
            <div>
              <p className="mb-2 text-label tracking-label uppercase">Kleur 1</p>
              <PillRadio label="Kleur 1" value={a} onChange={(c) => setColors([c, b])} options={options(b)} />
            </div>
            <div>
              <p className="mb-2 text-label tracking-label uppercase">Kleur 2</p>
              <PillRadio label="Kleur 2" value={b} onChange={(c) => setColors([a, c])} options={options(a)} />
            </div>
            <p className="text-nav font-light text-ink-muted">We mengen ze gelijkmatig door het boeket.</p>
          </>
        ) : (
          <PillRadio label="Kleur van de rozen" value={a} onChange={(c) => setColors([c])} options={options()} />
        )}
      </div>
      {showErrors && <FieldError>{issues.colors}</FieldError>}
    </>
  )
}
