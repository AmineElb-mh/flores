/**
 * Geometrie van de FLORES.-roos (bovenaanzicht, zoals de rozenkoppen in hun ronde boeketten)
 * en van gipskruid. Pure functies → ook bruikbaar in Node (test-render) en bij prerendering.
 * Coördinaten: viewBox -50 -50 100 100.
 */

export type RoseTone = 'rood' | 'roze' | 'wit' | 'lila' | 'geel'

export const roseSymbolId = (tone: RoseTone) => `flores-rose-${tone}`
export const GYPSOPHILA_ID = 'flores-gypsophila'
/** viewBox van alle symbolen: roos ±49, ruimte rondom voor de schaduw. */
export const ROSE_VIEWBOX = '-56 -56 112 112'

/** Kleuren per tint: [hart (donker), basis, rand (licht), randlijn]. Rood/roze zijn de designtokens. */
export const ROSE_PALETTES: Record<RoseTone, { core: string; base: string; edge: string; rim: string; shade: string }> = {
  rood: { core: '#4a030c', base: '#8b0a1a', edge: '#c8283e', rim: '#e0566a', shade: '#6e0713' },
  roze: { core: '#b45a76', base: '#d98aa0', edge: '#f6c6d3', rim: '#fde7ee', shade: '#c97790' },
  wit: { core: '#cbbca6', base: '#ece4d6', edge: '#ffffff', rim: '#ffffff', shade: '#ddd2c1' },
  lila: { core: '#7d5a9c', base: '#b79bd6', edge: '#dccdf0', rim: '#f0e8fa', shade: '#9a7dbb' },
  geel: { core: '#c9a227', base: '#f6e08a', edge: '#fcefb4', rim: '#fff8d6', shade: '#e4cb6c' },
}

/** Eén bloemblad, wijzend naar boven vanuit de oorsprong, met licht golvende rand. */
export function petalPath(len: number, w: number): string {
  const f = (n: number) => n.toFixed(2)
  return [
    `M0 0`,
    `C${f(-w * 0.55)} ${f(-len * 0.12)} ${f(-w)} ${f(-len * 0.5)} ${f(-w * 0.72)} ${f(-len * 0.88)}`,
    `Q${f(-w * 0.38)} ${f(-len * 1.1)} 0 ${f(-len * 0.97)}`,
    `Q${f(w * 0.38)} ${f(-len * 1.1)} ${f(w * 0.72)} ${f(-len * 0.88)}`,
    `C${f(w)} ${f(-len * 0.5)} ${f(w * 0.55)} ${f(-len * 0.12)} 0 0Z`,
  ].join('')
}

/** Open buitenblaadjes (van buiten naar binnen): aantal, lengte, breedte, draaiing. */
export const ROSE_RINGS = [
  { n: 5, len: 49, w: 31, offset: 0 },
  { n: 5, len: 42, w: 27, offset: 36 },
] as const

export interface Crescent {
  d: string
  /** 0 = buitenste sikkel, 1 = hart */
  depth: number
}

/**
 * Het hart van de roos: strak gewikkelde blaadjes, van bovenaf gezien als
 * sikkels in een spiraal (gulden hoek), van groot naar klein.
 */
export function roseCrescents(count = 8): Crescent[] {
  const f = (n: number) => n.toFixed(2)
  const out: Crescent[] = []
  for (let k = 0; k < count; k++) {
    const t = k / (count - 1)
    const r = 33 - t * 26 // 33 → 7
    const start = (k * 137.5 * Math.PI) / 180
    const sweep = ((165 + t * 10) * Math.PI) / 180
    const p1 = [Math.cos(start) * r, Math.sin(start) * r]
    const p2 = [Math.cos(start + sweep) * r, Math.sin(start + sweep) * r]
    const inner = r * 1.08 // iets vlakkere binnenboog → dikke sikkel met spitse uiteinden
    out.push({
      d: `M${f(p1[0])} ${f(p1[1])}A${f(r)} ${f(r)} 0 0 1 ${f(p2[0])} ${f(p2[1])}A${f(inner)} ${f(inner)} 0 0 0 ${f(p1[0])} ${f(p1[1])}Z`,
      depth: t,
    })
  }
  return out
}

/** Deterministische pseudo-random (mulberry32) zodat het gipskruid er bij elke render hetzelfde uitziet. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Floret {
  x: number
  y: number
  r: number
  /** 0 = schaduwkant, 1 = in het licht */
  light: number
}

/**
 * Gipskruid: groepjes piepkleine bloemetjes, verspreid over een schijf (inner = 0)
 * of een ring (inner > 0). Straal in viewBox-eenheden (max 50).
 */
export function gypsophilaFlorets(clusters: number, inner = 0, seed = 7): Floret[] {
  const rnd = seeded(seed)
  const out: Floret[] = []
  for (let c = 0; c < clusters; c++) {
    const a = rnd() * Math.PI * 2
    const rr = Math.sqrt(inner ** 2 + rnd() * (45 ** 2 - inner ** 2))
    const cx = Math.cos(a) * rr
    const cy = Math.sin(a) * rr
    const n = 3 + Math.floor(rnd() * 5)
    for (let i = 0; i < n; i++) {
      const fa = rnd() * Math.PI * 2
      const fd = rnd() * 3.6
      const x = cx + Math.cos(fa) * fd
      const y = cy + Math.sin(fa) * fd
      out.push({
        x,
        y,
        r: 0.9 + rnd() * 1.1,
        light: Math.max(0, Math.min(1, 0.6 - (x + y) / 160 + (rnd() - 0.5) * 0.5)),
      })
    }
  }
  return out
}
