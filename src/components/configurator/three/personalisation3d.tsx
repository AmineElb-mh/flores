import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { CanvasTexture, DoubleSide, IcosahedronGeometry, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3 } from 'three'
import type { RibbonColor, RibbonInk } from '@/shared/catalog'
import { domeSurfaceY, ROSE_TOP, seeded, type DomeLayout } from './bouquetGeometry'

/**
 * De drie personalisaties op het 3D-boeket:
 * - BloemenLetter: een letter van gipskruid-bloemetjes op de rozen (zoals hun letterboeketten)
 * - Veil: een doorzichtige sluier (tule) over het boeket met namen en datum in script
 * - Ribbon: een wit of zwart lint met goud/wit/zwart tekst dat over het boeket ligt
 * Teksten worden op een canvas getekend en als textuur op de geometrie gelegd.
 */

const SCRIPT = '"Pinyon Script", cursive'

/** Tekent op een canvas en maakt er een sRGB-textuur van. */
function makeTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!, w, h)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Geeft het GPU-geheugen van een textuur vrij zodra die vervangen wordt of verdwijnt. */
function useDisposeTexture(texture: CanvasTexture) {
  useEffect(() => () => texture.dispose(), [texture])
}

/** Verkleint de lettergrootte tot de tekst in `maxWidth` past. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, family: string, start: number, maxWidth: number, weight = '') {
  let size = start
  ctx.font = `${weight} ${size}px ${family}`
  const w = ctx.measureText(text).width
  if (w > maxWidth) {
    size = Math.floor((size * maxWidth) / w)
    ctx.font = `${weight} ${size}px ${family}`
  }
  return size
}

/* ------------------------------------------------------------------ bloemenletter */

const floretGeometry = new IcosahedronGeometry(0.06, 0)

export function FlowerLetter({ layout, letter, slot, fontsReady }: { layout: DomeLayout; letter: string; slot: number; fontsReady: boolean }) {
  const ref = useRef<InstancedMesh>(null)

  const points = useMemo(() => {
    // Letter rasteren (dikke streek, zoals een gelegde letter van gipskruid)
    const size = 200
    const c = document.createElement('canvas')
    c.width = c.height = size
    const ctx = c.getContext('2d')!
    ctx.fillStyle = ctx.strokeStyle = '#000'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `500 ${size * 0.78}px "Jost", sans-serif`
    ctx.lineJoin = 'round'
    ctx.lineWidth = size * 0.05
    ctx.strokeText(letter, size / 2, size * 0.54)
    ctx.fillText(letter, size / 2, size * 0.54)
    const data = ctx.getImageData(0, 0, size, size).data
    const on = (x: number, y: number) => data[(y * size + x) * 4 + 3] > 110

    // Omlijning van de letter → schaal en middelpunt
    let minX = size, maxX = 0, minY = size, maxY = 0, area = 0
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (on(x, y)) {
          area++
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
    if (area === 0) return []
    const R = layout.radius
    const bw = maxX - minX + 1
    const bh = maxY - minY + 1
    const unit = Math.min((0.62 * R) / bh, (1.15 * R) / bw) // wereldeenheden per pixel
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2

    const rnd = seeded(letter.charCodeAt(0) * 13 + layout.roses.length)
    const target = Math.min(2800, Math.round((area * unit * unit) / 0.0055))
    const out: [number, number, number, number][] = []
    for (let tries = 0; out.length < target && tries < target * 30; tries++) {
      const px = Math.floor(rnd() * size)
      const py = Math.floor(rnd() * size)
      if (!on(px, py)) continue
      const x = (px - cx) * unit
      const z = slot * R + (py - cy) * unit
      const y = domeSurfaceY(layout, Math.hypot(x, z)) + ROSE_TOP + 0.02 + rnd() * 0.14
      out.push([x + (rnd() - 0.5) * 0.05, y, z + (rnd() - 0.5) * 0.05, 0.75 + rnd() * 0.9])
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, letter, slot, fontsReady])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new Matrix4()
    const q = new Quaternion()
    points.forEach(([x, y, z, s], i) => {
      m.compose(new Vector3(x, y, z), q, new Vector3(s, s, s))
      mesh.setMatrixAt(i, m)
    })
    mesh.count = points.length
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [points])

  return (
    <instancedMesh key={`${layout.roses.length}-${letter}-${points.length}`} ref={ref} args={[floretGeometry, undefined, Math.max(1, points.length)]}>
      <meshStandardMaterial color="#fbf8f2" roughness={0.95} emissive="#ffffff" emissiveIntensity={0.12} />
    </instancedMesh>
  )
}

/* ------------------------------------------------------------------ sluier */

export function Veil({
  layout,
  names,
  date,
  slot,
  fontsReady,
}: {
  layout: DomeLayout
  names?: string
  date?: string
  slot: number
  fontsReady: boolean
}) {
  const Rv = layout.radius * 1.12

  const geometry = useMemo(() => {
    const g = new PlaneGeometry(2 * Rv, 2 * Rv, 60, 60)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = -pos.getY(i) // scherm-boven = −z, dus textuur-boven = −z
      const r = Math.hypot(x, z)
      // Sluier hangt een stukje boven de rozen en valt buiten de rand soepel weg, met een zachte golving
      const wave = r > layout.radius ? Math.sin(Math.atan2(z, x) * 11) * 0.06 : 0
      pos.setXYZ(i, x, domeSurfaceY(layout, r, 1.7) + ROSE_TOP + 0.62 + wave, z)
    }
    g.computeVertexNormals()
    return g
  }, [layout, Rv])
  useEffect(() => () => geometry.dispose(), [geometry])

  const texture = useMemo(
    () =>
      makeTexture(1024, 1024, (ctx, W, H) => {
      const c = W / 2
      // Doorschijnende witte sluier met een iets helderder randje
      const g = ctx.createRadialGradient(c, c, c * 0.6, c, c, c)
      g.addColorStop(0, 'rgba(255,255,255,0.20)')
      g.addColorStop(1, 'rgba(255,255,255,0.34)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(c, c, c - 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'
      ctx.lineWidth = 6
      ctx.stroke()

      const lines = [names, date].filter(Boolean) as string[]
      if (!lines.length) return
      const yMid = H * (0.5 + (slot * layout.radius) / (2 * Rv))
      const chord = 2 * Math.sqrt(Math.max(0, c * c - (yMid - c) ** 2)) * 0.74
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#ffffff'
      ctx.shadowColor = 'rgba(60,0,10,0.85)'
      ctx.shadowBlur = 20
      // Twee keer tekenen: de glow wordt dichter, zodat wit ook tussen lichte rozen leesbaar blijft
      ctx.strokeStyle = '#ffffff'
      ctx.lineJoin = 'round'
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = 3
        const first = fitFont(ctx, lines[0], SCRIPT, names && date ? 150 : 170, chord)
        if (lines.length === 2) {
          ctx.strokeText(lines[0], c, yMid - first * 0.32)
          ctx.fillText(lines[0], c, yMid - first * 0.32)
          fitFont(ctx, lines[1], SCRIPT, Math.round(first * 0.62), chord * 0.8)
          ctx.strokeText(lines[1], c, yMid + first * 0.5)
          ctx.fillText(lines[1], c, yMid + first * 0.5)
        } else {
          ctx.strokeText(lines[0], c, yMid)
          ctx.fillText(lines[0], c, yMid)
        }
      }
      }),
    // fontsReady: opnieuw tekenen zodra het scriptlettertype er is
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [names, date, slot, layout, Rv, fontsReady],
  )
  useDisposeTexture(texture)

  return (
    <mesh geometry={geometry} renderOrder={3}>
      <meshStandardMaterial map={texture} transparent depthWrite={false} side={DoubleSide} roughness={0.9} emissive="#ffffff" emissiveIntensity={0.18} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ lint */

const RIBBON_FILL: Record<RibbonColor, string> = { wit: '#f7f4ee', zwart: '#141414', roze: '#f2b8c6' }

export function Ribbon({
  layout,
  text,
  color,
  ink,
  slot,
  fontsReady,
}: {
  layout: DomeLayout
  text: string
  color: RibbonColor
  ink: RibbonInk
  slot: number
  fontsReady: boolean
}) {
  const R = layout.radius
  const half = R + 1.0
  const width = Math.min(1.7, Math.max(1.15, 0.95 + 0.06 * R))
  const zc = slot * R

  const geometry = useMemo(() => {
    const g = new PlaneGeometry(2 * half, width, 140, 6)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = zc - pos.getY(i) // textuur-boven = scherm-boven = −z
      pos.setXYZ(i, x, domeSurfaceY(layout, Math.hypot(x, z), 1.5) + ROSE_TOP + 0.34, z)
    }
    g.computeVertexNormals()
    return g
  }, [layout, half, width, zc])
  useEffect(() => () => geometry.dispose(), [geometry])

  const W = 2048
  const H = Math.max(96, Math.round((W * width) / (2 * half)))
  const texture = useMemo(
    () =>
      makeTexture(W, H, (ctx, w, h) => {
      ctx.fillStyle = RIBBON_FILL[color]
      ctx.fillRect(0, 0, w, h)
      // Fijne satijnrand
      ctx.fillStyle = color === 'zwart' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.07)'
      ctx.fillRect(0, 0, w, 3)
      ctx.fillRect(0, h - 3, w, 3)

      const avail = (2 * R) / (2 * half) * w * 0.8
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const size = fitFont(ctx, text, SCRIPT, h * 0.7, avail)
      if (ink === 'goud') {
        const g = ctx.createLinearGradient(0, h / 2 - size / 2, 0, h / 2 + size / 2)
        g.addColorStop(0, '#8a5d12')
        g.addColorStop(0.5, '#d9ae4a')
        g.addColorStop(1, '#8a5d12')
        ctx.fillStyle = g
      } else {
        ctx.fillStyle = ink === 'wit' ? '#f6f3ec' : '#141414'
      }
      // Iets dikker dan het dunne scriptlettertype: een fijne rand in dezelfde kleur
      ctx.strokeStyle = ink === 'goud' ? '#9b6c18' : ink === 'wit' ? '#f6f3ec' : '#141414'
      ctx.lineWidth = Math.max(1.5, size * 0.018)
      ctx.lineJoin = 'round'
      ctx.strokeText(text, w / 2, h / 2 + size * 0.04)
      ctx.fillText(text, w / 2, h / 2 + size * 0.04)
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [text, color, ink, R, half, width, W, H, fontsReady],
  )
  useDisposeTexture(texture)

  return (
    <mesh geometry={geometry} renderOrder={2}>
      <meshStandardMaterial map={texture} roughness={0.4} metalness={color === 'zwart' ? 0.12 : 0} side={DoubleSide} />
    </mesh>
  )
}
