import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/components/layout/RootLayout'
import { CartPage, ConfiguratorPage, HomePage, NotFoundPage, PrivacyPage, TermsPage } from './pages'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'configurator', element: <ConfiguratorPage /> },
      { path: 'winkelwagen', element: <CartPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: 'voorwaarden', element: <TermsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
