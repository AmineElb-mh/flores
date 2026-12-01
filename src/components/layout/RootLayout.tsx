import { MotionConfig } from 'motion/react'
import { Suspense, useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { RoseSprite } from '@/components/roses/RoseSprite'
import { Toaster } from '@/components/ui/sonner'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

/** Scrollt naar #anker-secties (bv. /#collectie), ook nadat een lazy route is geladen. */
function useHashScroll() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (!hash) return
    let tries = 0
    let frame = 0
    const seek = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      else if (tries++ < 60) frame = requestAnimationFrame(seek)
    }
    seek()
    return () => cancelAnimationFrame(frame)
  }, [hash, pathname])
}

export function RootLayout() {
  useHashScroll()
  const { pathname } = useLocation()
  return (
    <MotionConfig reducedMotion="user">
    <div className="flex min-h-svh flex-col overflow-x-clip">
      <RoseSprite />
      <a
        href="#inhoud"
        className="sr-only z-50 rounded-full bg-primary px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Naar de inhoud
      </a>
      <SiteHeader />
      <main id="inhoud" className="flex-1">
        <Suspense fallback={<div className="min-h-[60svh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      {/* De configurator is één vast scherm: geen footer */}
      {!pathname.startsWith('/configurator') && <SiteFooter />}
      <Toaster position="top-center" />
      <ScrollRestoration // De configurator opent altijd bovenaan (geen hersteld scrollpunt); andere pagina's onthouden hun positie
        getKey={(loc) => (loc.pathname.startsWith('/configurator') ? loc.key : loc.pathname)} />
    </div>
    </MotionConfig>
  )
}
