import { useSyncExternalStore } from 'react'

/** true zolang de mediaquery klopt (live bijgewerkt). Server/prerender: false. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mql = matchMedia(query)
      mql.addEventListener('change', cb)
      return () => mql.removeEventListener('change', cb)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}
