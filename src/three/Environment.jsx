/**
 * NEUTRAL EXHIBITION-CENTRE CONTEXT — paved forecourt, a generic metal-panel hall frontage
 * with a glazed entrance band and a cantilevered canopy, planters, trees and lamp posts.
 * The frontage stands on the hall entrance line, set by each option's configurable gateway →
 * hall distance. It is a neutral stand-in: door positions and widths are not
 * modelled and must be taken from the venue drawing. Sky fades day → night.
 */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { K } from './kit/parts'
import { pavingTexture, facadeTexture, glazingTexture } from '../lib/textures'
import { paint, matt, metal, lens } from '../lib/materials'
import { latheGeometry } from './kit/geometry'
import { anim } from '../lib/anim'
import { SITE } from '../config/dimensions'
import { useStore } from '../state/store'
import { siteLayout } from '../lib/siteLayout'

const DAY = { top: new THREE.Color('#7fa9de'), mid: new THREE.Color('#cfe0f2'), low: new THREE.Color('#f3efe6') }
const NIGHT = { top: new THREE.Color('#050a22'), mid: new THREE.Color('#101a42'), low: new THREE.Color('#2a2350') }

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: DAY.top.clone() }, mid: { value: DAY.mid.clone() }, low: { value: DAY.low.clone() } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP;
          void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.55, h)) : mid; c = mix(low, c, smoothstep(-0.02, 0.12, h));
          gl_FragColor = vec4(c, 1.0); }`,
      }),
    [],
  )
  useFrame(() => {
    const k = anim.night
    mat.uniforms.top.value.lerpColors(DAY.top, NIGHT.top, k)
    mat.uniforms.mid.value.lerpColors(DAY.mid, NIGHT.mid, k)
    mat.uniforms.low.value.lerpColors(DAY.low, NIGHT.low, k)
  })
  return (
    <mesh material={mat} raycast={() => null} renderOrder={-1}>
      <sphereGeometry args={[420, 32, 16]} />
    </mesh>
  )
}

function Ground() {
  const map = useMemo(() => {
    const t = pavingTexture().clone()
    t.repeat.set(220 / 4.8, 160 / 4.8)
    t.needsUpdate = true
    return t
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow raycast={() => null}>
      <planeGeometry args={[220, 160]} />
      <meshStandardMaterial map={map} roughness={0.92} color="#ffffff" />
    </mesh>
  )
}

function Facade({ z, plan = false }) {
  const W = SITE.facadeWidth
  const H = SITE.facadeHeight
  const G = SITE.glazedBandWidth
  const { panel, glazing } = useMemo(() => {
    const p = facadeTexture().clone()
    p.repeat.set(W / 6, H / 6)
    p.needsUpdate = true
    const g = glazingTexture().clone()
    g.repeat.set(G / 1.5, 1)
    g.needsUpdate = true
    return { panel: p, glazing: g }
  }, [W, H, G])
  const glazH = 6.4
  return (
    <group position={[0, 0, z]}>
      {/* hall mass */}
      <mesh position={[0, H / 2, -9]} receiveShadow castShadow>
        <boxGeometry args={[W, H, 18]} />
        <meshStandardMaterial map={panel} roughness={0.6} metalness={0.15} />
      </mesh>
      {/* recessed glazed entrance band */}
      <mesh position={[0, glazH / 2, 0.02]}>
        <planeGeometry args={[G, glazH]} />
        <meshStandardMaterial map={glazing} roughness={0.12} metalness={0.4} />
      </mesh>
      <mesh position={[0, glazH + 0.2, 0.01]} material={matt('#9aa0ab')}>
        <boxGeometry args={[G + 0.4, 0.4, 0.2]} />
      </mesh>
      {/* cantilevered entrance canopy (no columns in front of the doors), 7.4 m up, well above the
          14 ft gateway; left out of the plan view so that the extension underneath stays visible */}
      {!plan && (
        <mesh position={[0, glazH + 1.0, 3]} material={paint('#eceef2', 0.4)} castShadow receiveShadow>
          <boxGeometry args={[G + 6, 0.45, 6]} />
        </mesh>
      )}
      {/* hall entrance line: a flush threshold band in front of the glazing */}
      <mesh position={[0, 0.004, 0.25]} rotation={[-Math.PI / 2, 0, 0]} material={matt('#8f8c86')} receiveShadow>
        <planeGeometry args={[W, 0.5]} />
      </mesh>
    </group>
  )
}

function Tree({ position, h = 6, r = 2 }) {
  const trunk = latheGeometry('trunk', [[0.0, 0], [0.18, 0], [0.13, 1.2], [0.1, 2.4], [0.0, 2.6]], 10, 10)
  return (
    <group position={position}>
      <mesh geometry={trunk} material={matt('#6c5a49')} castShadow scale={[1, h / 6, 1]} />
      {[
        [0, h * 0.62, 0, r],
        [r * 0.45, h * 0.72, r * 0.2, r * 0.75],
        [-r * 0.4, h * 0.74, -r * 0.25, r * 0.7],
        [0, h * 0.86, 0, r * 0.65],
      ].map(([x, y, z, rr], i) => (
        <mesh key={i} position={[x, y, z]} material={matt('#5f7d4f', null, 0.95)} castShadow>
          <icosahedronGeometry args={[rr, 1]} />
        </mesh>
      ))}
      <mesh position={[0, 0.25, 0]} material={matt('#a9a49b')} castShadow receiveShadow>
        <cylinderGeometry args={[1.1, 1.15, 0.5, 24]} />
      </mesh>
    </group>
  )
}

function Lamp({ position }) {
  const ref = useRef()
  return (
    <group position={position}>
      <mesh position={[0, 3.5, 0]} material={metal('#3b4354', 0.5)} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 7, 10]} />
      </mesh>
      <mesh position={[0.45, 7, 0]} material={metal('#3b4354', 0.5)}>
        <boxGeometry args={[1.0, 0.08, 0.14]} />
      </mesh>
      <mesh ref={ref} position={[0.85, 6.93, 0]} rotation={[Math.PI / 2, 0, 0]} material={lens('#ffe2b0')}>
        <planeGeometry args={[0.34, 0.16]} />
      </mesh>
    </group>
  )
}

export default function Environment() {
  const variant = useStore((s) => s.variant)
  const d = useStore((s) => s.dims[s.variant])
  const hallZ = siteLayout(variant, d).hallZ
  const plan = useStore((s) => s.view === 'top')
  const backZ = [hallZ + 4, hallZ + 12].filter((z) => z < -3)
  return (
    <>
      <Sky />
      <K kind="context">
        <Ground />
        <Facade z={hallZ} plan={plan} />
        {[-1, 1].flatMap((s) => [13, 21, 29].map((z) => <Tree key={`${s}${z}`} position={[s * 18, 0, z]} h={6 + (z % 3) * 0.5} />))}
        {/* trees near the hall only on the far (−x) side, so the side elevation stays clear */}
        {backZ.map((z) => (
          <Tree key={`b${z}`} position={[-26, 0, z]} h={7} r={2.4} />
        ))}
        {[-1, 1].flatMap((s) => [11, 25].map((z) => <Lamp key={`${s}${z}`} position={[s * 15, 0, z]} />))}
      </K>
    </>
  )
}
