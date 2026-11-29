/** Centrale bedrijfsgegevens — gebruikt in footer, metadata, JSON-LD en leverlogica. */
export const site = {
  name: 'FLORES.',
  legalName: 'Flores Antwerp',
  tagline: 'Grote rozenboeketten, met naam, datum en een lint vol woorden.',
  url: 'https://www.flores-antwerpen.be', // [AANNAME] definitief domein nog te bevestigen
  locale: 'nl-BE',
  address: {
    street: 'De Bosschaertstraat 174',
    postalCode: '2020',
    city: 'Antwerpen',
    country: 'BE',
    // [AANNAME] benaderende coördinaten — vóór fase 6 verifiëren (basis voor de leverstraal)
    geo: { lat: 51.1966, lng: 4.3963 },
  },
  contact: {
    whatsapp: '+32466235864',
    whatsappDisplay: '+32 466 23 58 64',
    email: 'Flores.antwerp@hotmail.com',
  },
  socials: {
    instagram: { handle: '@flores.antwerp', url: 'https://www.instagram.com/flores.antwerp/' },
    tiktok: { handle: '@flores.antwerpen', url: 'https://www.tiktok.com/@flores.antwerpen' },
  },
  /** Afhalen: elke dag 08:00–17:00 (bevestigd door klant, 29-11-2026). */
  pickupHours: { open: '08:00', close: '17:00', days: 'Elke dag' },
  /** Levering binnen 15 km rond de winkel (voorlopig, bevestigd door klant). */
  deliveryRadiusKm: 15,
  stats: {
    // Uit het design ("1,5M keer gezien", "22,9K volgers"); bevestigd 29-11-2026.
    views: '1,5M',
    followers: '22,9K',
    googleRating: 4.9,
    googleReviewCount: 116,
  },
} as const

export const whatsappUrl = (text?: string) =>
  `https://wa.me/${site.contact.whatsapp.replace('+', '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
