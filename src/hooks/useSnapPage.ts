import { useEffect } from 'react'

/**
 * Zet scroll-snap (mandatory) aan voor de huidige pagina. De regel zelf staat in index.css
 * (html.snap-page) en geldt alleen vanaf 600px schermhoogte, zodat inhoud nooit vastzit.
 */
export function useSnapPage() {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('snap-page')
    return () => root.classList.remove('snap-page')
  }, [])
}
