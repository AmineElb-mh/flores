import { RadioGroup } from 'radix-ui'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const pill =
  'inline-flex min-h-12 items-center gap-2 rounded-full border border-ink px-5 py-3 text-pill font-medium tracking-pill transition-[color,background-color,transform] hover:bg-ink hover:text-cream active:scale-[0.97] disabled:cursor-not-allowed disabled:border-line disabled:text-ink-muted disabled:hover:bg-transparent lg:px-[30px] lg:py-4'
const pillOn = 'border-rose-700 bg-rose-700 text-white hover:bg-rose-950 hover:text-white'

export interface PillOption<T extends string> {
  value: T
  label: ReactNode
  /** Toegankelijke naam als `label` geen tekst is of extra uitleg nodig heeft. */
  ariaLabel?: string
  disabled?: boolean
}

/** Eén keuze uit pills (Radix RadioGroup: pijltjestoetsen, schermlezers). */
export function PillRadio<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
  itemClassName,
}: {
  label: string
  value: T | undefined
  onChange: (v: T) => void
  options: PillOption<T>[]
  className?: string
  /** Extra klassen per pill (bv. om pillen gelijk over de breedte te verdelen). */
  itemClassName?: (index: number) => string
}) {
  return (
    <RadioGroup.Root
      aria-label={label}
      value={value ?? ''}
      onValueChange={(v) => onChange(v as T)}
      className={cn('flex flex-wrap gap-2.5', className)}
    >
      {options.map((o, i) => (
        <RadioGroup.Item
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          aria-label={o.ariaLabel}
          className={cn(pill, 'data-[state=checked]:border-rose-700 data-[state=checked]:bg-rose-700 data-[state=checked]:text-white', itemClassName?.(i))}
        >
          {o.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

/** Aan/uit-pill (aria-pressed), voor meerkeuze zoals kleuren en personalisatie. */
export function PillToggle({
  pressed,
  onPressedChange,
  children,
  disabled,
  describedBy,
  className,
}: {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  children: ReactNode
  disabled?: boolean
  describedBy?: string
  className?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onPressedChange(!pressed)}
      className={cn(pill, pressed && pillOn, className)}
    >
      {children}
    </button>
  )
}

/** Foutmelding onder een veld of stap. */
export function FieldError({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null
  return (
    <p id={id} role="alert" className="mt-2 text-label text-destructive">
      {children}
    </p>
  )
}
