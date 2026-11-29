/**
 * Hoeveel zichtbare CSS-rozen een boeket van n rozen voorstelt.
 * Symbolisch zoals in het design (enkele grote, overlappende rozen), niet letterlijk.
 * 1 → 1 · 10 → 3 · 20/30 → 4 · 40/50 → 5 · 100 → 7 · 150 → 9
 */
export function visualRoseCount(n: number) {
  if (n <= 1) return 1
  return Math.min(14, Math.round(1 + Math.sqrt(n) * 0.62))
}

/** Diameter per roos (in % van het kader): minder rozen = grotere rozen. */
export function roseSize(visual: number) {
  return visual === 1 ? 46 : Math.max(28, 64 - visual * 4)
}
