import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { RoseCluster } from '@/components/roses/RoseCluster'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cn } from '@/lib/utils'
import type { DraftBouquet } from '@/shared/bouquet'

const BouquetScene = lazy(() => import('./three/BouquetScene'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Valt terug op 2D als de 3D-scène crasht (oude GPU, context lost…). */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView] as const
}

/**
 * Live preview van het boeket: 3D (Three.js) met 2D-terugval.
 * 3D laadt pas na de eerste render (aparte chunk), zodat de pagina snel verschijnt.
 */
export function BouquetPreview({ bouquet, className }: { bouquet: DraftBouquet; className?: string }) {
  const reduced = usePrefersReducedMotion()
  const [ref, inView] = useInView<HTMLDivElement>()
  const [mode, setMode] = useState<'2d' | '3d'>('2d')
  // Touch: niet slepen, zodat de pagina gewoon scrollt
  const [coarse] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches)

  useEffect(() => {
    // Na de eerste paint 3D proberen (Safari kent geen requestIdleCallback)
    const t = setTimeout(() => hasWebGL() && setMode('3d'), 150)
    return () => clearTimeout(t)
  }, [])

  const { count, colors, finish, personalisation: p } = bouquet
  const letter = p.letter && colors.length === 2 && count >= 50 ? p.letter : undefined
  const fallback = <RoseCluster count={count} colors={colors} gypsophila={finish === 'gipskruid'} className="mx-auto w-[78%]" />

  return (
    <div ref={ref} className={cn('relative', className)}>
      <div className="absolute inset-0 grid place-items-center">
        {mode === '3d' ? (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <div className="size-full">
                <BouquetScene
                  count={count}
                  colors={colors}
                  finish={finish}
                  letter={letter}
                  autoRotate={!reduced}
                  interactive={!coarse}
                  active={inView}
                />
              </div>
            </Suspense>
          </SceneBoundary>
        ) : (
          fallback
        )}
      </div>

      {/* Naam + datum in script over het boeket, zoals hun bedrukte tule */}
      {(p.names || p.date) && (
        <div className="pointer-events-none absolute inset-x-0 top-[40%] text-center font-script text-white [text-shadow:0_1px_12px_rgba(60,0,10,.55)]">
          {p.names && <p className="text-[clamp(1.75rem,4.2vw,3rem)] leading-tight">{p.names}</p>}
          {p.date && <p className="mt-1 text-[clamp(1.25rem,2.6vw,2rem)]">{p.date}</p>}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Voorbeeld: {count} rozen in {colors.join(' en ')}
        {letter ? `, met de letter ${letter}` : ''}
        {p.names ? `, met de namen ${p.names}` : ''}.
      </p>
    </div>
  )
}
