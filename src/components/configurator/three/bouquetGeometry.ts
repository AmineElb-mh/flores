/**
 * 3D-geometrie van het FLORES.-boeket (Three.js, procedureel — geen externe modellen).
 *
 * - createRoseGeometry(): één roos uit vijf lagen gebogen bloemblaadjes (knop → open),
 *   met grijswaarden als vertex colors; de kleur komt per instantie (InstancedMesh).
 * - domeLayout(): de rozen op een koepel, verdeeld volgens de gulden hoek, met het echte aantal.
 * - roseColorIndices(): 1 kleur, of 2 kleuren gelijkmatig gemengd
 * - domeSurfaceY(): hoogte van het boeketoppervlak (voor letter, sluier en lint).
 */
import { BufferGeometry, Float32BufferAttribute, Matrix4, PlaneGeometry, Quaternion, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/* ------------------------------------------------------------------ roos */

interface PetalLayer {
  n: number
  len: number
  /** halve breedte */
  hw: number
  /** afstand van de as */
  r0: number
  /** kanteling naar buiten in graden (0 = rechtop/gesloten) */
  tilt: number
  /** hoe sterk de randen naar binnen krullen */
  cup: number
  /** hoe sterk de top naar buiten omkrult */
  curl: number
  /** lichtheid aan de basis / top */
  shade: [number, number]
}

const LAYERS: PetalLayer[] = [
  { n: 3, len: 0.42, hw: 0.24, r0: 0.0, tilt: 4, cup: 0.22, curl: 0, shade: [0.18, 0.5] },
  { n: 4, len: 0.52, hw: 0.32, r0: 0.05, tilt: 14, cup: 0.2, curl: 0, shade: [0.26, 0.66] },
  { n: 5, len: 0.62, hw: 0.42, r0: 0.09, tilt: 30, cup: 0.18, curl: 0.04, shade: [0.34, 0.82] },
  { n: 5, len: 0.7, hw: 0.5, r0: 0.13, tilt: 50, cup: 0.15, curl: 0.08, shade: [0.42, 0.94] },
  { n: 6, len: 0.76, hw: 0.54, r0: 0.17, tilt: 70, cup: 0.12, curl: 0.14, shade: [0.5, 1] },
]

/** Seeded pseudo-random (mulberry32): elke render ziet er hetzelfde uit. */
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

function petal(layer: PetalLayer, angle: number): BufferGeometry {
  const g = new PlaneGeometry(1, 1, 6, 7)
  const pos = g.attributes.position
  const colors: number[] = []
  const tilt = (layer.tilt * Math.PI) / 180
  const v3 = new Vector3()
  const rotY = new Matrix4().makeRotationY(angle)

  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) // -0.5 … 0.5 (breedte)
    const v = pos.getY(i) + 0.5 // 0 … 1 (basis → top)
    // Silhouet: smalle basis, brede afgeronde top
    const width = Math.sin(Math.PI * (0.18 + 0.72 * v)) ** 0.7 * layer.hw
    const x = u * 2 * width
    let y = v * layer.len
    // Komvorm: randen krullen naar het hart (+z), top krult naar buiten (−z)
    let z = layer.cup * (u * 2) ** 2 * (0.4 + v) - layer.curl * v ** 3
    // Kantelen naar buiten rond de x-as
    const yy = y * Math.cos(tilt) + z * Math.sin(tilt)
    z = -y * Math.sin(tilt) + z * Math.cos(tilt)
    y = yy
    v3.set(x, y, z - layer.r0).applyMatrix4(rotY)
    pos.setXYZ(i, v3.x, v3.y, v3.z)
    // Basis donkerder dan de top, randen iets lichter
    const s = layer.shade[0] + (layer.shade[1] - layer.shade[0]) * v ** 0.8 + Math.abs(u) * 0.06
    colors.push(s, s, s)
  }
  g.setAttribute('color', new Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

/** Eén roos, as = +Y, diameter ≈ 1,7 eenheden. */
export function createRoseGeometry(): BufferGeometry {
  const parts: BufferGeometry[] = []
  LAYERS.forEach((layer, li) => {
    for (let k = 0; k < layer.n; k++) {
      const angle = (k / layer.n) * Math.PI * 2 + li * 0.9
      parts.push(petal(layer, angle))
    }
  })
  const merged = mergeGeometries(parts)!
  parts.forEach((p) => p.dispose())
  return merged
}

/* ------------------------------------------------------------------ koepel */

export interface RosePlacement {
  /** positie op de koepel */
  position: Vector3
  /** oriëntatie (as van de roos = normaal van de koepel) */
  quaternion: Quaternion
  scale: number
  /** coördinaten op de schijf (voor het letterpatroon), genormaliseerd −1 … 1 */
  disc: [number, number]
}

export interface DomeLayout {
  roses: RosePlacement[]
  /** straal van de bol waarop de rozen liggen */
  sphere: number
  /** straal van het rozenoppervlak (bovenaanzicht) */
  radius: number
  /** hoogte van de rand van de koepel */
  edgeY: number
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const SPACING = 0.62

/** Het echte aantal rozen op een koepel, dicht tegen elkaar zoals in hun ronde boeketten. */
export function domeLayout(count: number): DomeLayout {
  const rnd = seeded(count * 31 + 7)
  const radius = SPACING * Math.sqrt(count) + 0.35
  const sphere = Math.max(radius * 1.7, 2.6)
  const up = new Vector3(0, 1, 0)
  const roses: RosePlacement[] = []

  for (let i = 0; i < count; i++) {
    const r = SPACING * Math.sqrt(i + 0.5)
    const a = i * GOLDEN
    const x = Math.cos(a) * r
    const z = Math.sin(a) * r
    const y = Math.sqrt(Math.max(0, sphere ** 2 - r ** 2)) - sphere
    const normal = new Vector3(x, y + sphere, z).normalize()
    const q = new Quaternion().setFromUnitVectors(up, normal)
    q.multiply(new Quaternion().setFromAxisAngle(up, rnd() * Math.PI * 2))
    roses.push({
      position: new Vector3(x, y, z),
      quaternion: q,
      scale: 0.9 + rnd() * 0.14,
      disc: [x / radius, z / radius],
    })
  }
  const edgeY = Math.sqrt(Math.max(0, sphere ** 2 - radius ** 2)) - sphere
  return { roses, sphere, radius, edgeY }
}

/* ------------------------------------------------------------------ oppervlak */

/** Hoogte van het rozenoppervlak op afstand r van het midden; erbuiten valt het weg (draperie van lint en sluier). */
export function domeSurfaceY(layout: DomeLayout, r: number, droop = 1.1): number {
  const { sphere, radius } = layout
  const onDome = (rr: number) => Math.sqrt(Math.max(0, sphere ** 2 - rr ** 2)) - sphere
  return r <= radius ? onDome(r) : onDome(radius) - (r - radius) * droop
}

/** De rozenkoppen steken ± dit boven het oppervlak uit. */
export const ROSE_TOP = 0.5

/**
 * Verticale plaats (in eenheden van de boeketstraal, − = bovenkant van het scherm) van de drie
 * personalisaties, zodat ze elkaar niet overlappen.
 */
export function personalisationSlots(has: { letter: boolean; veil: boolean; ribbon: boolean }) {
  const { letter: l, veil: v, ribbon: r } = has
  if (l && v && r) return { letter: -0.46, veil: -0.02, ribbon: 0.46 }
  if (l && v) return { letter: -0.34, veil: 0.36, ribbon: 0 }
  if (l && r) return { letter: -0.36, veil: 0, ribbon: 0.3 }
  if (v && r) return { letter: 0, veil: -0.3, ribbon: 0.3 }
  return { letter: 0, veil: 0, ribbon: 0.04 }
}

/* ------------------------------------------------------------------ kleuren */

/**
 * Kleurindex (0 of 1) per roos.
 * - 1 kleur → alles 0
 * - 2 kleuren → precies de helft elk, gelijkmatig gemengd
 */
export function roseColorIndices(layout: DomeLayout, colorCount: number): number[] {
  const n = layout.roses.length
  if (colorCount < 2) return new Array(n).fill(0)
  // Gelijkmatig mengen: helft van de indices in vaste, geschudde volgorde
  const rnd = seeded(n * 17 + 3)
  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const out = new Array(n).fill(0)
  order.slice(0, Math.floor(n / 2)).forEach((i) => (out[i] = 1))
  return out
}
