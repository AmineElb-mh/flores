import { useEffect, useState } from 'react'

const FONT_LOADS = ['64px "Pinyon Script"', '500 64px "Jost"']

/** Wacht tot de webfonts geladen zijn (een canvas tekent anders met een reservefont). */
export function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    const done = () => alive && setReady(true)
    Promise.all(FONT_LOADS.map((f) => document.fonts.load(f, 'AaBb 123 ♥'))).then(done, done)
    return () => {
      alive = false
    }
  }, [])
  return ready
}
