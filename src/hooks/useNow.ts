import { useEffect, useState } from 'react'

/** Huidige tijd, elke 30 s bijgewerkt (tijdsloten verlopen live). */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
