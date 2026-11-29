import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

const SECTIONS = [
  { id: 'top', label: 'Start' },
  { id: 'collectie', label: 'Collectie' },
  { id: 'teller', label: 'Rozen-teller' },
  { id: 'momenten', label: 'Momenten' },
  { id: 'volg-ons', label: 'Social' },
  { id: 'fotos', label: 'Foto’s' },
  { id: 'flowerbar', label: 'Flowerbar' },
] as const

/**
 * Sectie-navigatie: puntjes aan de rand, volgt de scroll (IntersectionObserver) en scrollt bij een klik.
 * Verdwijnt boven de footer. De actieve stip schuift mee (layoutId).
 */
export function SectionDots() {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState<string>('top')
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const ratios = new Map<string, number>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target.id, e.intersectionRatio)
        const best = [...ratios.entries()].sort((a, b) => b[1] - a[1])[0]
        if (best && best[1] > 0.3) setActive(best[0])
      },
      { threshold: [0, 0.3, 0.5, 0.7, 1] },
    )
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id)
      if (el) io.observe(el)
    }
    const footer = document.querySelector('footer')
    const fio = new IntersectionObserver(([e]) => setHidden(e.intersectionRatio > 0.25), { threshold: [0, 0.25, 0.5] })
    if (footer) fio.observe(footer)
    return () => {
      io.disconnect()
      fio.disconnect()
    }
  }, [])

  const go = (id: string) => {
    const behavior = reduced ? 'auto' : 'smooth'
    if (id === 'top') window.scrollTo({ top: 0, behavior })
    else document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
  }

  return (
    <nav
      aria-label="Secties"
      className={`fixed top-1/2 right-1 z-30 -translate-y-1/2 transition-opacity duration-300 lg:right-4 ${hidden ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <ul className="flex flex-col rounded-full bg-cream/75 py-1 shadow-logo backdrop-blur">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => go(s.id)}
              aria-label={s.label}
              aria-current={active === s.id ? 'true' : undefined}
              title={s.label}
              className="relative grid size-6 place-items-center rounded-full"
            >
              <span className="size-1.5 rounded-full bg-ink/35" />
              {active === s.id && (
                <motion.span
                  layoutId="section-dot"
                  className="absolute size-2.5 rounded-full bg-rose-700"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
