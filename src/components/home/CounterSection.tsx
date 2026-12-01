import { useRef } from 'react'
import { RoseCounter } from '@/components/counter/RoseCounter'
import { useSectionProgress } from '@/hooks/useSectionProgress'

/**
 * Collectie + rozen-teller op één scherm (vervangt de losse collectie-sectie). Scroll-gekoppeld: terwijl de sectie in beeld schuift (progress 0 → 1)
 * groeit het boeket van 1 roos naar het gekozen aantal, en telt het getal mee.
 * Bij prefers-reduced-motion staat het boeket meteen compleet; op mobiel groeit het op tijd (niet op scroll) zodra de sectie in beeld komt.
 */
export function CounterSection() {
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref, ['start end', 'start 0.15'], 1, true)
  return (
    <section
      ref={ref}
      id="collectie"
      aria-label="Kies jouw aantal rozen"
      className="px-page mx-auto flex h-[calc(var(--app-h)-var(--header-h))] min-h-[520px] scroll-mt-[var(--header-h)] max-w-page snap-start lg:snap-always items-center"
    >
      <RoseCounter className="w-full" progress={progress} />
    </section>
  )
}
