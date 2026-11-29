import { site } from '@/config/site'

interface SeoProps {
  title?: string
  description?: string
  path?: string
}

/**
 * Pagina-metadata. React 19 hoist <title>/<meta> zelf naar <head>,
 * dus react-helmet-async is niet nodig. Uitbreiding (OG-beeld, JSON-LD) volgt in fase 8.
 */
export function Seo({ title, description = site.tagline, path = '/' }: SeoProps) {
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — Rozenboeketten in Antwerpen`
  const url = new URL(path, site.url).toString()
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="nl_BE" />
    </>
  )
}
