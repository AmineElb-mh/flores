import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  CanvasTexture,
  Color,
  DoubleSide,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Object3D,
  Quaternion,
  Vector2,
  Vector3,
  type BufferGeometry,
} from 'three'
import type { ColorId, FinishId, RibbonColor, RibbonInk } from '@/shared/catalog'
import { createRoseGeometry, domeLayout, roseColorIndices, seeded, type DomeLayout } from './bouquetGeometry'
import { useFontsReady } from '@/hooks/useFontsReady'
import { FlowerLetter, Ribbon, Veil } from './personalisation3d'

/** Rozenkleuren in 3D (iets helderder dan de 2D-tokens: belichting dimt ze). */
const ROSE_3D: Record<ColorId, string> = { rood: '#a3101f', roze: '#efa7ba', wit: '#f6f1e8' }

export interface BouquetSceneProps {
  count: number
  colors: ColorId[]
  finish: FinishId
  /** Bloemenletter (gipskruid) */
  letter?: string
  /** Namen en datum op de sluier */
  names?: string
  date?: string
  /** Tekst en opmaak van het lint */
  ribbon?: string
  ribbonColor: RibbonColor
  ribbonInk: RibbonInk
  /** Automatisch draaien (uit bij prefers-reduced-motion) */
  autoRotate: boolean
  /** Slepen om te draaien (uit op touch, zodat de pagina gewoon scrollt) */
  interactive: boolean
  /** Niet in beeld → niet renderen */
  active: boolean
}

/* ------------------------------------------------------------------ rozen */

const roseGeometry = createRoseGeometry()
const dummy = new Object3D()

function Roses({ layout, colors }: { layout: DomeLayout; colors: ColorId[] }) {
  const meshA = useRef<InstancedMesh>(null)
  const meshB = useRef<InstancedMesh>(null)

  const split = useMemo(() => {
    const idx = roseColorIndices(layout, colors.length)
    return [layout.roses.filter((_, i) => idx[i] === 0), layout.roses.filter((_, i) => idx[i] === 1)]
  }, [layout, colors.length])

  useLayoutEffect(() => {
    ;[meshA.current, meshB.current].forEach((mesh, k) => {
      if (!mesh) return
      split[k].forEach((r, i) => {
        dummy.position.copy(r.position)
        dummy.quaternion.copy(r.quaternion)
        dummy.scale.setScalar(r.scale)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      })
      mesh.count = split[k].length
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    })
  }, [split])

  return (
    <>
      {[0, 1].map((k) => (
        <instancedMesh
          key={`${k}-${layout.roses.length}`}
          ref={k === 0 ? meshA : meshB}
          args={[roseGeometry, undefined, layout.roses.length]}
          visible={split[k].length > 0}
        >
          <meshStandardMaterial
            vertexColors
            color={ROSE_3D[colors[k] ?? colors[0]]}
            roughness={0.62}
            metalness={0}
            side={DoubleSide}
          />
        </instancedMesh>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ gipskruid */

const floretGeometry = new IcosahedronGeometry(0.055, 0)

function Gypsophila({ layout }: { layout: DomeLayout }) {
  const ref = useRef<InstancedMesh>(null)
  const count = Math.round(320 * (layout.radius + 0.8))

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const rnd = seeded(layout.roses.length + 99)
    const m = new Matrix4()
    const v = new Vector3()
    let i = 0
    while (i < count) {
      // Groepjes bloemetjes in een ring rond de rozen
      const a = rnd() * Math.PI * 2
      const r = layout.radius + 0.1 + rnd() * 0.85
      const cx = Math.cos(a) * r
      const cz = Math.sin(a) * r
      const cy = layout.edgeY - 0.15 + rnd() * 0.45 - (r - layout.radius) * 0.35
      const n = 4 + Math.floor(rnd() * 6)
      for (let k = 0; k < n && i < count; k++, i++) {
        v.set(cx + (rnd() - 0.5) * 0.28, cy + (rnd() - 0.5) * 0.18, cz + (rnd() - 0.5) * 0.28)
        const s = 0.7 + rnd() * 0.7
        m.compose(v, new Quaternion(), new Vector3(s, s, s))
        mesh.setMatrixAt(i, m)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [layout, count])

  return (
    <instancedMesh key={count} ref={ref} args={[floretGeometry, undefined, count]}>
      <meshStandardMaterial color="#fbf8f2" roughness={0.9} emissive="#ffffff" emissiveIntensity={0.08} />
    </instancedMesh>
  )
}

/* ------------------------------------------------------------------ verpakking */

/** Zachte golving langs de rand, sterker naarmate het hoger komt. */
function waveWrap(g: BufferGeometry, y: number) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i))
    const lift = Math.max(0, (p.getY(i) - (y - 1.6)) / 1.9)
    const wave = 1 + 0.05 * Math.sin(a * 9) * lift
    p.setXYZ(i, p.getX(i) * wave, p.getY(i) + 0.12 * Math.sin(a * 9 + 1) * lift, p.getZ(i) * wave)
  }
  g.computeVertexNormals()
}

/** Folie/tule rond het boeket (draaiprofiel met geschulpte rand) plus een smalle strook voor de bies. */
function useWrapGeometry(layout: DomeLayout): { body: BufferGeometry; rim: BufferGeometry } {
  return useMemo(() => {
    const R = layout.radius
    const y = layout.edgeY
    const a = new Vector2(R + 0.55, y - 0.35)
    const b = new Vector2(R + 1.15, y + 0.3)
    const body = new LatheGeometry([new Vector2(0.25, y - 2.8), new Vector2(R * 0.55, y - 1.6), a, b], 72)
    // Bies: de buitenste 25% van de flare, net iets groter zodat hij boven de folie ligt
    const rim = new LatheGeometry([a.clone().lerp(b, 0.72).multiplyScalar(1.004), b.clone().multiplyScalar(1.004)], 72)
    waveWrap(body, y)
    waveWrap(rim, y)
    return { body, rim }
  }, [layout])
}

function Wrap({ layout, finish }: { layout: DomeLayout; finish: FinishId }) {
  const { body, rim } = useWrapGeometry(layout)

  if (finish === 'gipskruid') {
    // Gipskruid-rand op witte tule (zoals hun ronde boeketten)
    return (
      <mesh geometry={body}>
        <meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.55} side={DoubleSide} depthWrite={false} />
      </mesh>
    )
  }
  if (finish === 'folie-zwart') {
    // Doorschijnend rookgrijs papier met een zwarte bies, zoals op hun foto's
    return (
      <group>
        <mesh geometry={body} renderOrder={1}>
          <meshStandardMaterial color="#26262b" roughness={0.4} transparent opacity={0.68} side={DoubleSide} depthWrite={false} />
        </mesh>
        <mesh geometry={rim} renderOrder={1}>
          <meshStandardMaterial color="#0b0b0d" roughness={0.45} side={DoubleSide} />
        </mesh>
      </group>
    )
  }
  // folie-wit: mat doorschijnend wit papier
  return (
    <mesh geometry={body} renderOrder={1}>
      <meshStandardMaterial color="#f6f2ea" roughness={0.75} transparent opacity={0.78} side={DoubleSide} depthWrite={false} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ schaduw & camera */

function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(60,20,20,0.35)')
    g.addColorStop(1, 'rgba(60,20,20,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new CanvasTexture(c)
  }, [])
}

/** Kijkhoek: vaste hoogte (52° boven het boeket); alleen horizontaal draaien. */
const POLAR = ((90 - 52) * Math.PI) / 180
const lookTarget = (radius: number) => new Vector3(0, -0.4 - radius * 0.12, 0)

/** Camera schuift vloeiend mee met de grootte van het boeket (alleen de afstand). */
function CameraRig({ radius }: { radius: number }) {
  const { camera } = useThree()
  const offset = useRef(new Vector3())
  useFrame((_, dt) => {
    const target = lookTarget(radius)
    // Volledig boeket incl. verpakking (≈ radius + 1,5) in beeld bij fov 32°
    const dist = ((radius + 1.6) / Math.tan((32 / 2) * (Math.PI / 180))) * 0.98
    offset.current.copy(camera.position).sub(target)
    const current = offset.current.length()
    const next = current + (dist - current) * (1 - Math.exp(-dt * 4))
    camera.position.copy(target).add(offset.current.setLength(next))
  })
  return null
}

/* ------------------------------------------------------------------ scene */

export default function BouquetScene({
  count,
  colors,
  finish,
  letter,
  names,
  date,
  ribbon,
  ribbonColor,
  ribbonInk,
  autoRotate,
  interactive,
  active,
}: BouquetSceneProps) {
  const layout = useMemo(() => domeLayout(count), [count])
  const shadow = useShadowTexture()
  const fontsReady = useFontsReady()
  const hasVeil = !!(names || date)

  useEffect(() => () => shadow.dispose(), [shadow])

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 32, position: [0, 16, 12.5], near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: interactive ? 'none' : 'pan-y' }}
      aria-hidden="true"
    >
      <hemisphereLight args={[new Color('#fff8f2'), new Color('#e6c3bb'), 1.1]} />
      <directionalLight position={[4, 9, 6]} intensity={2.1} />
      <directionalLight position={[-6, 4, -3]} intensity={0.55} color="#ffe6ea" />

      <group position={[0, 0, 0]}>
        <Roses layout={layout} colors={colors} />
        {letter && <FlowerLetter layout={layout} letter={letter} slot={0} fontsReady={fontsReady} />}
        {ribbon && <Ribbon layout={layout} text={ribbon} color={ribbonColor} ink={ribbonInk} slot={0.04} fontsReady={fontsReady} />}
        {hasVeil && <Veil layout={layout} names={names} date={date} slot={0} fontsReady={fontsReady} />}
        {finish === 'gipskruid' && <Gypsophila layout={layout} />}
        <Wrap layout={layout} finish={finish} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, layout.edgeY - 2.85, 0]}>
          <planeGeometry args={[layout.radius * 3.4 + 3, layout.radius * 3.4 + 3]} />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} />
        </mesh>
      </group>

      <CameraRig radius={layout.radius} />
      <OrbitControls
        makeDefault
        target={lookTarget(layout.radius)}
        enableZoom={false}
        enablePan={false}
        enableRotate={interactive}
        minPolarAngle={POLAR}
        maxPolarAngle={POLAR}
        autoRotate={autoRotate}
        autoRotateSpeed={0.7}
        enableDamping
      />
    </Canvas>
  )
}
