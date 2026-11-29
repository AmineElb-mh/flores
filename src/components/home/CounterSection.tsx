import { RoseCounter } from '@/components/counter/RoseCounter'

/** Rozen-teller op een eigen scherm. */
export function CounterSection() {
  return (
    <section
      id="teller"
      aria-label="Rozen-teller"
      className="px-page mx-auto flex h-dvh min-h-[600px] max-w-page snap-start items-center"
    >
      <RoseCounter className="w-full" />
    </section>
  )
}
