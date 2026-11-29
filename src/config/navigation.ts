/** Hoofdnavigatie (volgorde en labels uit het design). */
export const mainNav = [
  { label: 'Collectie', to: '/#collectie' },
  { label: 'Configurator', to: '/configurator' },
  { label: 'Momenten', to: '/#momenten' },
] as const

/** Extra links in mobiel menu en footer (niet in de desktopnav van het design). */
export const secondaryNav = [{ label: 'Flowerbar', to: '/#flowerbar' }] as const

export const legalNav = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Voorwaarden', to: '/voorwaarden' },
] as const
