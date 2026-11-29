import { lazy } from 'react'

// Route-based code splitting: elke pagina is een aparte chunk.
export const HomePage = lazy(() => import('@/pages/HomePage'))
export const ConfiguratorPage = lazy(() => import('@/pages/ConfiguratorPage'))
export const CartPage = lazy(() => import('@/pages/CartPage'))
export const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'))
export const TermsPage = lazy(() => import('@/pages/TermsPage'))
export const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
