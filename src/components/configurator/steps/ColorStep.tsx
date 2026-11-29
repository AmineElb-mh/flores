import { Rose } from '@/components/roses/RoseCluster'
import { COLORS, MAX_COLORS, type ColorId } from '@/shared/catalog'
import { useBouquetStore } from '@/stores/bouquetStore'
import type { Issues } from '../steps'
import { FieldError, PillToggle } from '../ui/Pills'

export function ColorStep({ issues, showErrors }: { issues: Issues; showErrors: boolean }) {
  const colors = useBouquetStore((s) => s.bouquet.colors)
  const letter = useBouquetStore((s) => s.bouquet.personalisation.letter)
  const toggle = useBouquetStore((s) => s.toggleColor)

  return (
    <>
      <p id="kleur-uitleg" className="mb-5 text-nav font-light">
        Kies één kleur, of combineer er {MAX_COLORS}. {colors.length === 2 && 'We mengen ze gelijkmatig door het boeket.'}
      </p>
      <div role="group" aria-label="Kleur van de rozen" className="flex flex-wrap gap-2.5">
        {(Object.keys(COLORS) as ColorId[]).map((c) => {
          const index = colors.indexOf(c)
          return (
            <PillToggle key={c} pressed={index >= 0} onPressedChange={() => toggle(c)} describedBy="kleur-uitleg">
              <Rose color={c} className="size-6" />
              {COLORS[c].label}
              {colors.length === 2 && index >= 0 && <span className="sr-only">(kleur {index + 1})</span>}
            </PillToggle>
          )
        })}
      </div>
      {letter && colors.length === 2 && (
        <p className="mt-4 text-nav font-light">
          De letter ‘{letter}’ maken we in <strong className="font-medium">{COLORS[colors[1]].label.toLowerCase()}</strong> op
          een bed van {COLORS[colors[0]].label.toLowerCase()}.
        </p>
      )}
      {showErrors && <FieldError>{issues.colors}</FieldError>}
    </>
  )
}
