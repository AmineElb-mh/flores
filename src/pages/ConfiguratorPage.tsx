import { ChevronLeft } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Dot } from '@/components/brand/Dot'
import { BouquetPreview } from '@/components/configurator/BouquetPreview'
import { PriceSummary } from '@/components/configurator/PriceSummary'
import { firstInvalidStep, STEPS, stepIssues, type StepId } from '@/components/configurator/steps'
import { ColorStep } from '@/components/configurator/steps/ColorStep'
import { CountStep } from '@/components/configurator/steps/CountStep'
import { DeliveryStep } from '@/components/configurator/steps/DeliveryStep'
import { ExtrasStep } from '@/components/configurator/steps/ExtrasStep'
import { FinishStep } from '@/components/configurator/steps/FinishStep'
import { PersonalisationStep } from '@/components/configurator/steps/PersonalisationStep'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { useNow } from '@/hooks/useNow'
import { formatEuro } from '@/lib/format'
import { cn } from '@/lib/utils'
import { bouquetSchema } from '@/shared/bouquet'
import { ROSE_COUNTS, type RoseCount } from '@/shared/catalog'
import { checkTiming } from '@/shared/delivery'
import { priceBouquet } from '@/shared/pricing'
import { useBouquetStore } from '@/stores/bouquetStore'
import { useCartStore } from '@/stores/cartStore'

const pad = (n: number) => String(n).padStart(2, '0')

export default function ConfiguratorPage() {
  const bouquet = useBouquetStore((s) => s.bouquet)
  const setCount = useBouquetStore((s) => s.setCount)
  const reset = useBouquetStore((s) => s.reset)
  const addToCart = useCartStore((s) => s.add)
  const now = useNow()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const [params, setParams] = useSearchParams()

  const [step, setStep] = useState(0)
  const [reached, setReached] = useState(0)
  const [showErrors, setShowErrors] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  const current: StepId = STEPS[step].id
  const issues = useMemo(() => stepIssues(current, bouquet, now), [current, bouquet, now])
  const quote = useMemo(() => priceBouquet(bouquet), [bouquet])
  const isLast = step === STEPS.length - 1

  // ?rozen=50 vanuit de collectie
  useEffect(() => {
    const n = Number(params.get('rozen'))
    if (ROSE_COUNTS.includes(n as RoseCount)) setCount(n as RoseCount)
    if (params.has('rozen')) setParams({}, { replace: true })
  }, [params, setParams, setCount])

  // Focus naar de staptitel bij elke stapwissel (toetsenbord & schermlezer)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
  }, [step, reduced])

  const goTo = (i: number) => {
    setStep(i)
    setReached((r) => Math.max(r, i))
    setShowErrors(false)
  }

  const submit = () => {
    const invalid = firstInvalidStep(bouquet, now)
    if (invalid >= 0) {
      goTo(invalid)
      setShowErrors(true)
      toast.error(`Nog even naar stap ${pad(invalid + 1)}: ${STEPS[invalid].title.toLowerCase()}.`)
      return
    }
    const parsed = bouquetSchema.safeParse(bouquet)
    if (!parsed.success || checkTiming(parsed.data.delivery, new Date())) {
      goTo(STEPS.length - 1)
      setShowErrors(true)
      return
    }
    addToCart(parsed.data)
    reset()
    setStep(0)
    setReached(0)
    toast.success('In je wagen. Wat een boeket.', {
      action: { label: 'Bekijk je wagen', onClick: () => navigate('/winkelwagen') },
    })
  }

  const next = () => {
    if (Object.keys(issues).length > 0) return setShowErrors(true)
    if (isLast) submit()
    else goTo(step + 1)
  }

  const stepProps = { issues, showErrors }

  return (
    <>
      <Seo
        title="Stel jouw boeket samen"
        description="Kies het aantal rozen, één of twee kleuren, de afwerking en jouw woorden. Bekijk je boeket live in 3D."
        path="/configurator"
      />
      <div className="px-page mx-auto max-w-page pb-32 lg:pb-24">
        <h1 className="pt-4 font-display text-display-md font-normal lg:pt-8">
          Jouw boeket
          <Dot />
        </h1>

        <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          {/* Preview — mobiel bovenaan, desktop rechts en sticky */}
          <aside className="min-w-0 lg:sticky lg:top-6 lg:order-2 lg:self-start" aria-label="Voorbeeld van je boeket">
            <div className="relative">
              <div className="absolute inset-0 rounded-arch bg-blush-400/35" aria-hidden="true" />
              <BouquetPreview bouquet={bouquet} className="aspect-square w-full lg:aspect-[4/4.4]" />
              <p className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-label text-ink-muted lg:hidden">
                {bouquet.count} rozen · draait vanzelf
              </p>
            </div>
            <PriceSummary quote={quote} onSubmit={submit} className="relative mx-3 -mt-10 hidden lg:block" />
          </aside>

          <div className="min-w-0 lg:order-1">
            {/* Stappen */}
            <nav aria-label="Stappen">
              <ol className="relative flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
                {STEPS.map((s, i) => (
                  <li key={s.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      disabled={i > reached}
                      aria-current={i === step ? 'step' : undefined}
                      className={cn(
                        'relative rounded-full px-3.5 py-2 text-label tracking-label uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                        i === step ? 'bg-ink text-cream' : 'hover:bg-gypsophila',
                      )}
                    >
                      <span className="font-display text-sm normal-case">{pad(i + 1)}.</span>
                      <span className={cn('pl-1.5', i !== step && 'sr-only')}>{s.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <AnimatePresence mode="wait" initial={false}>
              <motion.section
                key={current}
                aria-labelledby="stap-titel"
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: -24 }}
                transition={{ duration: reduced ? 0.12 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8"
              >
                <h2
                  id="stap-titel"
                  ref={headingRef}
                  tabIndex={-1}
                  className="mb-6 scroll-mt-6 text-label tracking-label uppercase outline-none"
                >
                  <span className="font-display text-lg text-rose-700">{pad(step + 1)}.</span> {STEPS[step].title}
                </h2>
                {current === 'aantal' && <CountStep />}
                {current === 'kleur' && <ColorStep {...stepProps} />}
                {current === 'afwerking' && <FinishStep />}
                {current === 'personalisatie' && <PersonalisationStep {...stepProps} />}
                {current === 'extras' && <ExtrasStep />}
                {current === 'levering' && <DeliveryStep {...stepProps} now={now} />}
              </motion.section>
            </AnimatePresence>

            {/* Navigatie (desktop) */}
            <div className="mt-10 hidden items-center gap-3 lg:flex">
              {step > 0 && (
                <Button variant="outline" onClick={() => goTo(step - 1)}>
                  <ChevronLeft aria-hidden="true" /> Vorige
                </Button>
              )}
              <Button onClick={next}>{isLast ? 'In winkelwagen.' : 'Volgende.'}</Button>
            </div>

            {/* Overzicht onderaan (mobiel) */}
            <PriceSummary quote={quote} className="mt-10 lg:hidden" />
          </div>
        </div>
      </div>

      {/* Vaste balk onderaan (mobiel) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          {step > 0 && (
            <Button variant="outline" size="icon" onClick={() => goTo(step - 1)} aria-label="Vorige stap">
              <ChevronLeft aria-hidden="true" />
            </Button>
          )}
          <div className="mr-auto">
            <p className="text-label text-ink-muted">Totaal</p>
            <p className="font-display text-2xl leading-none">{formatEuro(quote.total)}</p>
          </div>
          <Button onClick={next}>{isLast ? 'In winkelwagen.' : 'Volgende.'}</Button>
        </div>
      </div>
    </>
  )
}
