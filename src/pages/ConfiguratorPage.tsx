import { ChevronLeft } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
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
  const scrollerRef = useRef<HTMLDivElement>(null)
  const stepsRef = useRef<HTMLOListElement>(null)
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
    scrollerRef.current?.scrollTo({ top: 0 })
  }, [step])

  // Op smalle schermen scrolt de stappenbalk: houd de actieve stap in beeld
  useEffect(() => {
    stepsRef.current
      ?.querySelector('[aria-current="step"]')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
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
      {/* Vast kader: header + configurator = exact één scherm (dvh). Alleen de stap-inhoud scrolt, indien nodig. */}
      <div className="px-page mx-auto flex h-[calc(100dvh-var(--header-h))] min-h-[520px] max-w-page flex-col overflow-hidden pb-[4.75rem] lg:pb-5">
        <h1 className="sr-only lg:not-sr-only lg:font-display lg:text-5xl lg:font-normal [@media(height<820px)]:lg:sr-only">
          Jouw boeket
          <Dot />
        </h1>

        <div className="grid min-h-0 flex-1 grid-rows-[calc(28*var(--sv))_minmax(0,1fr)] gap-2 lg:mt-3 lg:grid-cols-[1.35fr_1fr] lg:grid-rows-1 lg:gap-10">
          {/* Preview — mobiel bovenaan, desktop rechts */}
          <aside className="flex min-h-0 min-w-0 flex-col lg:order-2" aria-label="Voorbeeld van je boeket">
            <div className="relative min-h-0 flex-1">
              <div className="absolute inset-0 rounded-arch bg-blush-400/35" aria-hidden="true" />
              <BouquetPreview bouquet={bouquet} className="absolute inset-0" />
              <p className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-label text-ink-muted lg:hidden">
                {bouquet.count} rozen · draait vanzelf
              </p>
            </div>
            <PriceSummary quote={quote} onSubmit={submit} compact className="relative mt-3 hidden shrink-0 lg:block" />
          </aside>

          <div className="flex min-h-0 min-w-0 flex-col lg:order-1">
            <nav aria-label="Stappen" className="shrink-0">
              {/* Alle titels zijn altijd zichtbaar. Brede schermen: alles in één rij. Smaller: de rij scrolt
                  (met zachte randen) en de actieve stap staat steeds in het midden. */}
              <ol
                ref={stepsRef}
                className="-mx-4 flex items-center gap-1 overflow-x-auto px-4 min-[1340px]:gap-0 [mask-image:linear-gradient(to_right,transparent,#000_14px,#000_calc(100%-14px),transparent)] [scrollbar-width:none] min-[1340px]:mx-0 min-[1340px]:justify-between min-[1340px]:overflow-visible min-[1340px]:px-0 min-[1340px]:[mask-image:none]"
              >
                {STEPS.map((s, i) => (
                  <li key={s.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      disabled={i > reached}
                      aria-label={`Stap ${i + 1}: ${s.title}`}
                      aria-current={i === step ? 'step' : undefined}
                      className={cn(
                        'flex items-center gap-1.5 rounded-full px-3 py-2 text-[11.5px] min-[1340px]:px-2.5 tracking-[0.06em] whitespace-nowrap uppercase transition-[color,background-color,transform] duration-200 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50',
                        i === step ? 'bg-ink text-cream' : 'text-ink hover:bg-gypsophila',
                      )}
                    >
                      <span className="font-display text-sm normal-case">{pad(i + 1)}.</span>
                      <span>{s.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <div ref={scrollerRef} className="-mx-1 min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-1 pt-4 pb-2 lg:pt-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.section
                  key={current}
                  aria-labelledby="stap-titel"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: -24 }}
                  transition={{ duration: reduced ? 0.12 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2
                    id="stap-titel"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mb-4 text-label tracking-label uppercase outline-none lg:mb-5"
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
            </div>

            {/* Navigatie (desktop) */}
            <div className="mt-3 hidden shrink-0 items-center gap-3 lg:flex">
              {step > 0 && (
                <Button variant="outline" onClick={() => goTo(step - 1)}>
                  <ChevronLeft aria-hidden="true" /> Vorige
                </Button>
              )}
              <Button onClick={next}>{isLast ? 'In winkelwagen.' : 'Volgende.'}</Button>
            </div>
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
            <p className="text-label text-ink-muted">
              Totaal ·{' '}
              <Sheet>
                <SheetTrigger className="underline underline-offset-4">details</SheetTrigger>
                <SheetContent side="bottom" className="rounded-t-card border-none bg-cream p-4">
                  <SheetTitle className="sr-only">Prijsoverzicht</SheetTitle>
                  <SheetDescription className="sr-only">Alle onderdelen van je boeket met hun prijs.</SheetDescription>
                  <PriceSummary quote={quote} compact className="mt-6 shadow-none" />
                </SheetContent>
              </Sheet>
            </p>
            <p data-testid="total" className="font-display text-2xl leading-none">{formatEuro(quote.total)}</p>
          </div>
          <Button onClick={next}>{isLast ? 'In winkelwagen.' : 'Volgende.'}</Button>
        </div>
      </div>
    </>
  )
}
