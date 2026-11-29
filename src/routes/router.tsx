import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/components/layout/RootLayout'
import { useBouquetStore } from '@/stores/bouquetStore'
import { CartPage, ConfiguratorPage, HomePage, NotFoundPage, PrivacyPage, TermsPage } from './pages'

/**
 * De configurator begint bij elke komst opnieuw (standaard: 30 rozen, rood, gipskruid, afhalen in de winkel):
 * geen opties meer die nog van een vorig bezoek geselecteerd staan. Alleen een pagina-refresh op de
 * configurator zelf bewaart de keuzes (anders raak je midden in het samenstellen alles kwijt).
 */
const navigationType = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type
let keepOnFirstVisit = navigationType === 'reload' && location.pathname === '/configurator'

function resetConfigurator() {
  if (keepOnFirstVisit) keepOnFirstVisit = false
  else useBouquetStore.getState().reset()
  return null
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'configurator',
        element: <ConfiguratorPage />,
        loader: resetConfigurator,
        // Niet opnieuw laden als alleen de ?rozen=-parameter verdwijnt, anders wordt de keuze weer gewist
        shouldRevalidate: () => false,
      },
      { path: 'winkelwagen', element: <CartPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: 'voorwaarden', element: <TermsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
