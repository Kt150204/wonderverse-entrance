/**
 * Scene assembly: renderer, day/night lighting, venue context, the selected design variation,
 * scale figures, selection outline and post-processing.
 */
import { Suspense, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment as Env, Lightformer, Html } from '@react-three/drei'
import { EffectComposer, Bloom, N8AO, ToneMapping, Vignette, SMAA, Outline, Selection } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useStore } from '../state/store'
import { anim } from '../lib/anim'
import { applyNight } from '../lib/materials'
import { PALETTE as P } from '../config/palette'
import Environment from './Environment'
import People from './People'
import CameraRig from './CameraRig'
import DimensionOverlay from './DimensionOverlay'
import { detailFor } from './views'
import SignaturePortal from './variants/SignaturePortal'
import CosmicGateway from './variants/CosmicGateway'
import ModularGate from './variants/ModularGate'

const MODELS = { A: SignaturePortal, B: CosmicGateway, C: ModularGate }
const SUN_DAY = new THREE.Color('#fff3e2')
const SUN_NIGHT = new THREE.Color('#8ea0ff')
const HEMI_SKY_DAY = new THREE.Color('#dfe9ff')
const HEMI_SKY_NIGHT = new THREE.Color('#2a3570')
const HEMI_GND_DAY = new THREE.Color('#b8ab98')
const HEMI_GND_NIGHT = new THREE.Color('#141428')

/** Eases the global day/night and exploded-view scalars and drives the lights from them. */
function Driver() {
  const sun = useRef()
  const hemi = useRef()
  const { scene } = useThree()
  useFrame((_, dt) => {
    const st = useStore.getState()
    const e = 1 - Math.exp(-dt * 2.4)
    anim.night += ((st.night ? 1 : 0) - anim.night) * e
    anim.explode += ((st.exploded ? 1 : 0) - anim.explode) * (1 - Math.exp(-dt * 2.0))
    if (Math.abs(anim.night - (st.night ? 1 : 0)) < 1e-3) anim.night = st.night ? 1 : 0
    const k = anim.night
    applyNight(k)
    if (sun.current) {
      sun.current.intensity = 2.6 * (1 - k) + 0.18 * k
      sun.current.color.lerpColors(SUN_DAY, SUN_NIGHT, k)
    }
    if (hemi.current) {
      hemi.current.intensity = 0.75 * (1 - k) + 0.32 * k
      hemi.current.color.lerpColors(HEMI_SKY_DAY, HEMI_SKY_NIGHT, k)
      hemi.current.groundColor.lerpColors(HEMI_GND_DAY, HEMI_GND_NIGHT, k)
    }
    scene.environmentIntensity = 1 - 0.85 * k
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#dfe9ff', '#b8ab98', 0.75]} />
      <directionalLight
        ref={sun}
        position={[26, 34, 30]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={5}
        shadow-camera-far={120}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
    </>
  )
}

function Effects() {
  const night = useStore((s) => s.night)
  return (
    <EffectComposer multisampling={0} enableNormalPass={false} autoClear={false}>
      <N8AO aoRadius={1.2} intensity={2.2} distanceFalloff={0.7} halfRes quality="medium" />
      <Outline visibleEdgeColor={0xffd43b} hiddenEdgeColor={0xf044a7} edgeStrength={60} width={1200} blur xRay={false} />
      <Bloom mipmapBlur intensity={night ? 1.25 : 0.35} luminanceThreshold={night ? 0.55 : 0.92} luminanceSmoothing={0.2} radius={0.72} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <SMAA />
      <Vignette offset={0.3} darkness={night ? 0.62 : 0.38} />
    </EffectComposer>
  )
}

function Callouts() {
  const view = useStore((s) => s.view)
  const variant = useStore((s) => s.variant)
  const d = useStore((s) => s.dims[s.variant])
  const designOnly = useStore((s) => s.designOnly)
  const det = detailFor(view, variant, d)
  if (designOnly || !det?.notes) return null
  return det.notes.map((n, i) => (
    <Html key={`${view}${i}`} position={n.p} zIndexRange={[20, 0]} className="callout-anchor" pointerEvents="none">
      <div className="callout" style={{ animationDelay: `${0.5 + i * 0.12}s` }}>
        <span className="callout-dot" />
        <span className="callout-text">
          <b>{String(i + 1).padStart(2, '0')}</b> {n.t}
        </span>
      </div>
    </Html>
  ))
}

const _box = new THREE.Box3()
const _tmp = new THREE.Box3()
const _v = new THREE.Vector3()
function grow(o) {
  if (o.userData.noMeasure) return
  if (o.isMesh && o.geometry) {
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    _tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
    // exact extent: only meshes that could push the box outwards are measured vertex by vertex
    if (!_box.containsBox(_tmp)) {
      const pos = o.geometry.attributes.position
      if (pos) for (let i = 0; i < pos.count; i++) _box.expandByPoint(_v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld))
      else _box.union(_tmp)
    }
  }
  for (const c of o.children) grow(c)
}

/**
 * Measures the overall bounding box of the variation's structure from its meshes (floor film,
 * photo-spot marker, floodlights and people excluded) whenever the model is assembled.
 */
function Measure({ variant, children }) {
  const ref = useRef()
  const tick = useRef(0)
  useFrame(() => {
    if (!ref.current || anim.explode > 1e-3 || ++tick.current % 15) return
    if (import.meta.env.DEV) window.__measureRoot = ref.current
    ref.current.updateWorldMatrix(true, true)
    _box.makeEmpty()
    grow(ref.current)
    if (_box.isEmpty()) return
    const m = { variant, w: _box.max.x - _box.min.x, h: _box.max.y, d: _box.max.z - _box.min.z, minX: _box.min.x, maxX: _box.max.x, minZ: _box.min.z, maxZ: _box.max.z }
    const cur = useStore.getState().measured
    if (!cur || cur.variant !== variant || Math.abs(cur.w - m.w) > 0.005 || Math.abs(cur.h - m.h) > 0.005 || Math.abs(cur.d - m.d) > 0.005) useStore.getState().setMeasured(m)
  })
  return <group ref={ref}>{children}</group>
}

function Model() {
  const variant = useStore((s) => s.variant)
  const d = useStore((s) => s.dims[s.variant])
  const M = MODELS[variant]
  return (
    <>
      <Measure variant={variant}>
        <M d={d} />
      </Measure>
      <People variant={variant} d={d} />
    </>
  )
}

export default function Scene() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 32, near: 0.2, far: 900, position: [-22, 9, 30] }}
      onPointerMissed={() => useStore.getState().select(null)}
    >
      <color attach="background" args={[P.deepNavy]} />
      <Suspense fallback={null}>
        <Env resolution={256} frames={1}>
          <Lightformer intensity={1.4} position={[0, 30, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[80, 80, 1]} color="#ffffff" />
          <Lightformer intensity={0.9} position={[-40, 8, 10]} rotation={[0, Math.PI / 2, 0]} scale={[60, 14, 1]} color="#dfe7ff" />
          <Lightformer intensity={0.7} position={[40, 8, 10]} rotation={[0, -Math.PI / 2, 0]} scale={[60, 14, 1]} color="#ffe6cc" />
          <Lightformer intensity={0.5} position={[0, 6, 50]} rotation={[0, Math.PI, 0]} scale={[60, 12, 1]} color="#ffffff" />
        </Env>
        <Driver />
        <Selection>
          <Effects />
          <Environment />
          <Model />
        </Selection>
        <Callouts />
        <DimensionOverlay />
      </Suspense>
      <CameraRig />
    </Canvas>
  )
}
