/** Elements shared by all three design variations. */
import { useMemo } from 'react'
import * as THREE from 'three'
import { paint, neon } from '../../lib/materials'
import { floorPathTexture, photoSpotTexture, tunnelTexture } from '../../lib/textures'
import { sweepGeometry } from '../kit/geometry'
import { ArchFrame, BarrierRun, Floodlight, K, Part, Scanner, SignText, Truss, BaseFrame, Slab, Wing } from '../kit/parts'
export { Ex } from '../kit/parts'
import { Bolt } from '../mascots/Mascots'
import { PALETTE as P } from '../../config/palette'

/**
 * Two-layer exit gate in the portal's language (A and B), under the 14 ft limit.
 * BOLT stands on his own ground plinth beside it, pointing the way out (revision 2: nothing on the crown).
 */
export function ExitGate({ layers, x, boltX = null, faces = [P.neonTeal, P.deepNavy], returns = [P.deepNavy, P.neonTeal], neons = [P.cloudWhite, P.sunshineYellow] }) {
  const front = layers[0]
  const bandMid = front.spring + front.innerRise + (front.outerRise - front.innerRise) / 2
  return (
    <Wing>
      <group position={[x, 0, 0]}>
        <Part id="exit" explode={[3, 0, 0]}>
          {layers.map((L, i) => (
            <ArchFrame key={i} L={L} face={faces[i]} returns={returns[i]} neonColor={neons[i]} />
          ))}
          <K kind="lettering">
            <SignText text="EXIT" cap={0.3} depth={0.06} position={[0, bandMid - 0.15, front.z + front.thickness / 2 + 0.03]} />
          </K>
        </Part>
      </group>
      {boltX != null && (
        <Part id="bolt" explode={[3, 0.6, 0.6]}>
          <K kind="sculpture">
            <MascotPlinth position={[boltX, 0, 0.5]} r={0.55} h={0.3} band={P.neonTeal} />
            <Bolt position={[boltX, 0.3, 0.5]} rotation={[0, -0.5, 0]} point={-1} />
          </K>
        </Part>
      )}
    </Wing>
  )
}

/** Simple truss exit for variant C (under 14 ft; the sign panel hangs 100 mm below the opening height). */
export function TrussExit({ x, w, h }) {
  return (
    <group position={[x, 0, 0]}>
      <Part id="exit" explode={[3, 0, 0]}>
        <K kind="structure">
          {[-1, 1].map((s) => (
            <group key={s}>
              <Truss len={h + 0.3} position={[s * (w / 2 + 0.15), 0, 0]} />
              <BaseFrame position={[s * (w / 2 + 0.15), 0, 0]} w={0.7} d={0.7} />
            </group>
          ))}
          <Truss len={w + 0.6} position={[-(w / 2 + 0.3), h + 0.45, 0]} rotation={[0, 0, -Math.PI / 2]} />
        </K>
        <K kind="graphics">
          <Slab w={w + 0.9} h={0.8} depth={0.06} r={0.12} material={paint(P.neonTeal, 0.5)} position={[0, h + 0.3, 0.22]} />
        </K>
        <K kind="lettering">
          <SignText text="EXIT" cap={0.36} depth={0.05} color={P.deepNavy} glow={false} position={[0, h + 0.12, 0.27]} />
        </K>
      </Part>
    </group>
  )
}

/**
 * Round-1 checking area: three entry lanes on the approach (the right-hand lane is the accessible /
 * buggy lane), with a QR scan pedestal at the gateway end of each lane, in front of the gateway.
 */
export function EntryLanes({ clearWidth, frontZ, length = 9 }) {
  const half = clearWidth / 2
  const lines = [-half, -half / 3, half / 3, half]
  const lane = clearWidth / 3
  const z0 = frontZ + 0.9
  return (
    <group>
      <Part id="queue" explode={[0, 0, 3]}>
        {lines.map((x, i) => (
          <BarrierRun key={i} a={[x, z0]} b={[x, z0 + length]} accent={i === 3 ? P.neonTeal : P.magenta} />
        ))}
      </Part>
      <Part id="scanners" explode={[0, 0.8, 1.2]}>
        <K kind="graphics">
          {[0, 1, 2].map((i) => (
            <Scanner key={i} position={[-half + lane * i + 0.3, 0, z0 + 0.6]} />
          ))}
        </K>
      </Part>
    </group>
  )
}

/**
 * Printed stretch-fabric tunnel skin swept along an open profile: the cosmic print outside, a starry
 * sky inside (one print tile per `bay` metres along the tunnel).
 */
export function TunnelSkin({ id, pts, z0, z1, bay }) {
  const geo = sweepGeometry(id, pts, z0, z1)
  const [outer, inner] = useMemo(
    () =>
      ['outer', 'inner'].map((kind) => {
        const t = tunnelTexture(kind).clone()
        t.repeat.set(1 / Math.max(1.2, bay), 1)
        t.needsUpdate = true
        const m = paint('#ffffff', kind === 'outer' ? 0.4 : 0.2).clone()
        m.map = t
        m.side = kind === 'outer' ? THREE.FrontSide : THREE.BackSide
        return m
      }),
    [bay],
  )
  return (
    <K kind="graphics">
      <mesh geometry={geo} material={outer} castShadow receiveShadow />
      <mesh geometry={geo} material={inner} receiveShadow />
    </K>
  )
}

/** Wonder Path printed floor film, from behind the gateway out along the approach. */
export function WonderPath({ width, z0, z1, laneMarker = false }) {
  const len = z1 - z0
  const tex = floorPathTexture(width, len, laneMarker)
  return (
    <group userData={{ noMeasure: true }}>
    <Part id="floor">
      <K kind="flooring">
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, (z0 + z1) / 2]} receiveShadow>
          <planeGeometry args={[width, len]} />
          <meshStandardMaterial map={tex} roughness={0.62} metalness={0} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      </K>
    </Part>
    </group>
  )
}

export function PhotoSpot({ position }) {
  const tex = photoSpotTexture()
  return (
    <group userData={{ noMeasure: true }}>
    <Part id="photospot">
      <K kind="flooring">
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.008, position[1]]} receiveShadow>
          <circleGeometry args={[1.1, 64]} />
          <meshStandardMaterial map={tex} roughness={0.6} polygonOffset polygonOffsetFactor={-3} />
        </mesh>
      </K>
    </Part>
    </group>
  )
}

/** The architectural lighting rig (fixtures + their real lights at night). */
export function LightingRig({ fixtures }) {
  return (
    <group userData={{ noMeasure: true }}>
      <Part id="lights">
        {fixtures.map((f, i) => (
          <Floodlight key={i} {...f} />
        ))}
      </Part>
    </group>
  )
}

/** Round mascot plinth with a name band. */
export function MascotPlinth({ position, r = 0.7, h = 0.35, color = P.deepNavy, band = P.sunshineYellow }) {
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} material={paint(color, 0.55)} castShadow receiveShadow>
        <cylinderGeometry args={[r, r * 1.04, h, 48]} />
      </mesh>
      <mesh position={[0, h - 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} material={neon(band, 0.5, 2)}>
        <torusGeometry args={[r + 0.005, 0.02, 8, 64]} />
      </mesh>
    </group>
  )
}
