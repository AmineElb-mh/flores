import { cn } from '@/lib/utils'

/** De FLORES.-punt — terugkerend grafisch element. Standaard rozenrood. */
export function Dot({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('text-rose-700', className)}>
      .
    </span>
  )
}
