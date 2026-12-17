/**
 * B · COSMIC GATEWAY — revision 5: the round-1 design under the 14 ft limit.
 * An open circular ring standing on two launch-pad plinths, two LED orbit arcs tilted forward and back
 * and pinned to the ring like a gyroscope (fixed), and a logo bridge across the ring that carries
 * WONDERVERSE and the event line below the arcs. Planet beacon + COSMO on the left, exit gate with BOLT
 * on the right, the round-1 entry lanes with QR pedestals in front. The ring's opening is carried on to
 * the hall entrance line as a round tunnel: hoops of the same opening under a printed fabric skin (a
 * starry sky inside) with LED orbit rails, ending in a hall ring. The 8–10 ft clear passage stays free.
 */
import { useMemo } from 'react'
import { layoutB, PLINTH_TOP } from '../../lib/portalMath'
import { logoB } from '../../lib/typeMetrics'
import { paint, neon, metal } from '../../lib/materials'
import { FONT_JSON, ringSectorGeometry, latheGeometry, tubeThrough, slabGeometry } from '../kit/geometry'
import { K, Part, LetterRow, Planet, Star, Truss, BaseFrame, Slab, Wing } from '../kit/parts'
import { ExitGate, EntryLanes, WonderPath, PhotoSpot, LightingRig, MascotPlinth, TunnelSkin } from './Shared'
import { Cosmo, Pixel, Bubbles } from '../mascots/Mascots'
import { PALETTE as P } from '../../config/palette'

const HOOPS = [P.magenta, P.cosmicPurple, P.electricBlue, P.neonTeal]
const HOOP_NEON = [P.neonTeal, P.sunshineYellow, P.magenta, P.sunshineYellow]
const RAILS = [P.magenta, P.neonTeal, P.sunshineYellow, P.neonTeal, P.magenta]
const arcPts = (r, a0, a1, z, n = 96) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(a0 + ((a1 - a0) * i) / n) * r, Math.sin(a0 + ((a1 - a0) * i) / n) * r, z])

function Ring({ lay }) {
  const a0 = -Math.PI / 2 + lay.halfGap
  const a1 = (3 * Math.PI) / 2 - lay.halfGap
  const t = lay.ringT
  const geo = ringSectorGeometry(lay.Ro, lay.Ri, a0, a1, t, 0.035, 160)
  const key = `${lay.Ro.toFixed(3)}:${lay.Ri.toFixed(3)}:${lay.halfGap.toFixed(3)}`
  return (
    <group position={[0, lay.cy, 0]}>
      <K kind="cladding">
        <mesh geometry={geo} material={[paint(P.deepNavy, 0.7), paint(P.electricBlue, 0.7)]} castShadow receiveShadow />
      </K>
      <K kind="lighting">
        <mesh geometry={tubeThrough(`b5-in:${key}`, arcPts(lay.Ri + 0.08, a0 + 0.03, a1 - 0.03, t / 2 + 0.02), 0.032)} material={neon(P.neonTeal)} />
        <mesh geometry={tubeThrough(`b5-out:${key}`, arcPts(lay.Ro - 0.08, a0 + 0.03, a1 - 0.03, t / 2 + 0.02), 0.032)} material={neon(P.magenta)} />
      </K>
      <K kind="structure">
        <mesh geometry={tubeThrough(`b5-spine:${key}`, arcPts(lay.Rm, a0, a1, 0, 64), 0.08)} material={metal('#59647a', 0.5)} castShadow />
      </K>
      <K kind="sculpture">
        {[-1, 1].map((s) => (
          <Star key={s} r={Math.min(0.17, lay.band * 0.42)} depth={0.06} position={[s * lay.Rm * Math.cos(Math.PI / 4), lay.Rm * Math.sin(Math.PI / 4), t / 2 + 0.04]} rotation={[0, 0, s * 0.3]} color={s < 0 ? P.sunshineYellow : P.neonTeal} glow />
        ))}
      </K>
    </group>
  )
}

/** Two half-circle orbit arcs tilted ±t about the ring's horizontal axis, pinned at the ring's sides, strutted at the crown. */
function Orbits({ lay }) {
  const o = lay.orbit
  const t = o.tilt
  const R = o.R
  return (
    <group position={[0, lay.cy, 0]}>
      {[1, -1].map((s) => (
        <group key={s} rotation={[s * t, 0, 0]}>
          <K kind="lighting">
            <mesh material={neon(s > 0 ? P.sunshineYellow : P.neonTeal, 0.7, 3.4)} castShadow>
              <torusGeometry args={[R, o.r, 12, 160, Math.PI]} />
            </mesh>
          </K>
        </group>
      ))}
      <K kind="structure">
        {/* crown struts: from the ring's crown out to each arc's crown */}
        {[1, -1].map((s) => (
          <mesh key={`st${s}`} geometry={tubeThrough(`b5-strut:${s}:${R.toFixed(3)}:${t.toFixed(3)}:${lay.Ro.toFixed(3)}`, [[0, lay.Ro - 0.12, 0], [0, R * Math.cos(t), s * R * Math.sin(t)]], 0.045, false, 0)} material={metal('#aeb6c4', 0.3)} castShadow />
        ))}
        {/* pivot brackets: from the ring's sides out to the arc ends */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[(s * (lay.Ro + R)) / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={metal('#aeb6c4', 0.3)} castShadow>
              <cylinderGeometry args={[0.07, 0.07, R - lay.Ro + 0.2, 16]} />
            </mesh>
            <mesh position={[s * R, 0, 0]} material={metal('#8f98a8', 0.3)} castShadow>
              <sphereGeometry args={[0.12, 20, 14]} />
            </mesh>
          </group>
        ))}
      </K>
    </group>
  )
}

function LogoBridge({ d, lay }) {
  const br = lay.bridge
  const logo = logoB(FONT_JSON, d, lay)
  const w = 2 * br.half
  const zf = br.z + br.depth / 2
  return (
    <group>
      <K kind="cladding">
        <Slab w={w} h={br.h} depth={br.depth} r={Math.min(0.22, br.h * 0.3)} material={paint(P.deepNavy, 0.7)} position={[0, br.bottom + br.h / 2, br.z]} />
      </K>
      <K kind="lighting">
        <mesh position={[0, br.bottom + 0.03, zf]} rotation={[0, 0, Math.PI / 2]} material={neon(P.sunshineYellow)}>
          <capsuleGeometry args={[0.025, w - 0.5, 6, 12]} />
        </mesh>
      </K>
      <K kind="lettering">
        <LetterRow text="WONDERVERSE" cap={logo.letter} depth={0.14} sides={[P.magenta, P.sunshineYellow, P.neonTeal, P.electricBlue, P.coralOrange, P.cosmicPurple]} position={[-logo.width / 2, logo.y, zf + 0.07]} />
        <LetterRow text="HITEX KIDS' FAIR 2027" cap={logo.fair} depth={0.04} sides={[P.sunshineYellow]} position={[-logo.fairW / 2, logo.fairY, zf + 0.02]} bevel={0.004} />
      </K>
    </group>
  )
}

function LaunchPad({ x, pads, side }) {
  const { w, d } = pads
  return (
    <group position={[x, 0, pads.z]}>
      <K kind="cladding">
        <mesh geometry={slabGeometry(w, d, PLINTH_TOP, 0.3, 0.04)} rotation={[-Math.PI / 2, 0, 0]} position={[0, PLINTH_TOP / 2, 0]} material={paint(P.deepNavy, 0.55)} castShadow receiveShadow />
        {[-0.6, -0.2, 0.2, 0.6].map((f) => (
          <mesh key={f} position={[f * w * 0.68, PLINTH_TOP * 0.55, d / 2 + 0.01]} rotation={[0, 0, side * 0.6]} material={paint(P.sunshineYellow, 0.7)}>
            <boxGeometry args={[0.1, 0.36, 0.02]} />
          </mesh>
        ))}
      </K>
      <K kind="lighting">
        <mesh position={[0, PLINTH_TOP - 0.04, d / 2]} rotation={[0, 0, Math.PI / 2]} material={neon(P.neonTeal)}>
          <capsuleGeometry args={[0.025, w - 0.5, 6, 12]} />
        </mesh>
      </K>
      <K kind="structure">
        <BaseFrame position={[0, 0, 0]} w={w - 0.3} d={d - 0.3} />
      </K>
    </group>
  )
}

/**
 * The round tunnel to the hall: hoops of the ring's own opening (spectrum colours, LED on the inner edge),
 * a stretch-fabric skin just outside them, five LED orbit rails along the inside, and the hall ring.
 */
function Tunnel({ lay }) {
  const t = lay.tunnel
  const h = t.hoop
  const cy = lay.cy
  const span = (r) => [-Math.asin(Math.min(1, cy / r)), Math.PI + Math.asin(Math.min(1, cy / r))]
  const [a0, a1] = span(h.innerR)
  const hoopGeo = ringSectorGeometry(h.outerR, h.innerR, a0, a1, h.t, 0.015, 120)
  const hr = lay.hallRing
  const hallGeo = ringSectorGeometry(hr.outerR, hr.innerR, a0, a1, hr.t, 0.025, 120)
  const key = `${h.innerR.toFixed(3)}:${cy.toFixed(3)}`
  const neonPts = useMemo(() => arcPts(h.innerR + 0.05, a0 + 0.04, a1 - 0.04, 0, 72), [h.innerR, a0, a1])
  const skin = useMemo(() => {
    const s0 = -Math.asin(Math.min(1, cy / h.skinR))
    const s1 = Math.PI - s0
    return Array.from({ length: 97 }, (_, i) => {
      const a = s1 - ((s1 - s0) * i) / 96
      return [h.skinR * Math.cos(a), Math.max(0, cy + h.skinR * Math.sin(a))]
    })
  }, [h.skinR, cy])
  const len = t.z0 - t.z1
  const zc = (t.z0 + t.z1) / 2
  return (
    <group>
      <TunnelSkin id={`tunnelB:${key}:${h.skinR.toFixed(3)}`} pts={skin} z0={t.z0 - 0.01} z1={t.z1 + 0.02} bay={t.hoopSpacing || 1.6} />
      {t.hoopZs.map((z, k) => (
        <group key={k} position={[0, cy, z]}>
          <K kind="cladding">
            <mesh geometry={hoopGeo} material={[paint(HOOPS[k % HOOPS.length], 0.6), paint(P.deepNavy, 0.6)]} castShadow receiveShadow />
          </K>
          <K kind="lighting">
            <mesh geometry={tubeThrough(`b5-hoop-neon:${key}`, neonPts, 0.022, false, 0)} material={neon(HOOP_NEON[k % HOOP_NEON.length])} position={[0, 0, h.t / 2 + 0.015]} />
          </K>
          <K kind="structure">
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * t.footX, 0.04 - cy, 0]} material={metal('#3d4658', 0.55)} castShadow>
                <boxGeometry args={[0.3, 0.08, 0.45]} />
              </mesh>
            ))}
          </K>
        </group>
      ))}
      <K kind="lighting">
        {t.rails.map(([x, y], i) => (
          <mesh key={i} position={[x, y, zc]} rotation={[Math.PI / 2, 0, 0]} material={neon(RAILS[i % RAILS.length])}>
            <capsuleGeometry args={[t.railR, len - 0.5, 6, 10]} />
          </mesh>
        ))}
      </K>
      <group position={[0, cy, hr.z]}>
        <K kind="cladding">
          <mesh geometry={hallGeo} material={[paint(P.magenta, 0.6), paint(P.deepNavy, 0.6)]} castShadow receiveShadow />
        </K>
        <K kind="lighting">
          <mesh geometry={tubeThrough(`b5-hall-neon:${key}`, neonPts, 0.03, false, 0)} material={neon(P.sunshineYellow)} position={[0, 0, hr.t / 2 + 0.02]} />
        </K>
      </group>
    </group>
  )
}

function Beacon({ d, x }) {
  const H = d.beaconHeight
  const col = latheGeometry(`beacon5:${H}`, [
    [0.0, 0],
    [0.5, 0],
    [0.46, 0.28],
    [0.33, H * 0.45],
    [0.27, H - 0.1],
    [0.0, H],
  ])
  return (
    <group position={[x, 0, -0.4]}>
      <K kind="cladding">
        <mesh geometry={col} material={paint(P.cosmicPurple, 0.65)} castShadow receiveShadow />
      </K>
      <K kind="lighting">
        {[0.25, 0.5, 0.75].map((f) => (
          <mesh key={f} position={[0, H * f, 0]} rotation={[Math.PI / 2, 0, 0]} material={neon(P.neonTeal)}>
            <torusGeometry args={[0.33 + (1 - f) * 0.11, 0.025, 8, 48]} />
          </mesh>
        ))}
      </K>
      <K kind="structure">
        <Truss len={H} position={[0, 0.1, 0]} w={0.22} />
      </K>
      <K kind="sculpture">
        <Planet dia={d.planetDia} position={[0, H + d.planetDia / 2 - 0.05, 0]} bands={[P.coralOrange, P.sunshineYellow, '#ff9a6b', P.magenta]} ringColor={P.neonTeal} ringTilt={[0.5, 0, 0.3]} ring={1.55} ringGlow seed={12} />
      </K>
    </group>
  )
}

export default function CosmicGateway({ d }) {
  const lay = useMemo(() => layoutB(d), [d])
  const cosmo = [lay.beaconX + 0.4, 1.6]
  const br = lay.bridge
  const fixtures = useMemo(
    () => [
      { position: [-(lay.W2 + 1.2), 0, 6.5], target: [-1.0, br.bottom + br.h / 2, br.z], color: '#fff1dc', intensity: 140 },
      { position: [lay.W2 + 1.2, 0, 6.5], target: [1.0, br.bottom + br.h / 2, br.z], color: '#fff1dc', intensity: 140 },
      { position: [-lay.pads.x - 1.2, 0, 2.8], target: [-lay.Ro + 0.4, lay.cy + 0.8, 0], color: P.magenta, intensity: 100 },
      { position: [lay.pads.x + 1.2, 0, 2.8], target: [lay.Ro - 0.4, lay.cy + 0.8, 0], color: P.neonTeal, intensity: 100 },
      { position: [-(lay.W2 + 1.6), 0, 11], target: [0, br.bottom + br.h / 2, br.z], color: '#ffffff', intensity: 170, angle: 0.2 },
      { position: [lay.W2 + 1.6, 0, 11], target: [0, br.bottom + br.h / 2, br.z], color: '#ffffff', intensity: 170, angle: 0.2 },
      { position: [-lay.Ro - 2.0, 0, lay.backZ - 2], target: [-lay.Ro + 0.3, 1.6, lay.backZ - 4.5], color: P.cosmicPurple, intensity: 70 },
      { position: [lay.Ro + 2.0, 0, lay.backZ - 2], target: [lay.Ro - 0.3, 1.6, lay.backZ - 4.5], color: P.electricBlue, intensity: 70 },
      { position: [lay.beaconX + 1.8, 0, 1.4], target: [lay.beaconX, d.beaconHeight + 0.5, -0.4], color: '#ffd8b0', intensity: 100, angle: 0.3 },
      { position: [lay.exitX - 1.9, 0, 2.6], target: [lay.exitX, 2.8, 0], color: '#bff7f0', intensity: 75 },
    ],
    [lay, br, d.beaconHeight],
  )
  return (
    <group>
      <Part id="ring" explode={[0, 1.6, 0]}>
        <Ring lay={lay} />
      </Part>
      <Part id="orbits" explode={[0, 3.0, 0]}>
        <Orbits lay={lay} />
      </Part>
      <Part id="logobridge" explode={[0, 0.8, 2.4]}>
        <LogoBridge d={d} lay={lay} />
      </Part>
      <Part id="launchpads" explode={[0, 0, 1.2]}>
        <LaunchPad x={-lay.pads.x} pads={lay.pads} side={-1} />
        <LaunchPad x={lay.pads.x} pads={lay.pads} side={1} />
      </Part>

      {/* the ring's opening carried on to the hall entrance line as a round tunnel */}
      <Part id="tunnel" explode={[0, 1.4, -1.2]}>
        <Tunnel lay={lay} />
      </Part>

      <Wing>
        <Part id="beacon" explode={[-2.4, 0, 0]}>
          <Beacon d={d} x={lay.beaconX} />
        </Part>
        <Part id="cosmo" explode={[-1.4, 0, 2.4]}>
          <K kind="sculpture">
            <MascotPlinth position={[cosmo[0], 0, cosmo[1]]} />
            <Cosmo position={[cosmo[0], 0.35, cosmo[1]]} rotation={[0, 0.4, 0]} />
          </K>
        </Part>
        <Part id="pixel" explode={[-1.6, 1, 1.6]}>
          <K kind="sculpture">
            <MascotPlinth position={[-lay.mascotX, 0, 0.4]} r={0.8} h={PLINTH_TOP} />
            <Pixel position={[-lay.mascotX, PLINTH_TOP, 0.4]} rotation={[0, 0.45, 0]} />
          </K>
        </Part>
        <Part id="bubbles" explode={[1.6, 1, 1.6]}>
          <K kind="sculpture">
            <MascotPlinth position={[lay.mascotX, 0, 0.4]} r={0.8} h={PLINTH_TOP} band={P.neonTeal} />
            <Bubbles position={[lay.mascotX, PLINTH_TOP - 0.02, 0.4]} rotation={[0, -0.45, 0]} />
          </K>
        </Part>
        <PhotoSpot position={[lay.beaconX + 2.8, 7.6]} />
      </Wing>

      <ExitGate layers={lay.exit} x={lay.exitX} boltX={lay.boltX} faces={[P.cosmicPurple, P.deepNavy]} returns={[P.deepNavy, P.neonTeal]} />

      {/* checking lanes in front of the ring, floor from the approach to the hall entrance line, lighting */}
      <EntryLanes clearWidth={d.clearWidth} frontZ={lay.frontZ} />
      <WonderPath width={d.clearWidth + 0.6} z0={lay.hallZ + 0.02} z1={lay.frontZ + 12.4} />
      <LightingRig fixtures={fixtures} />
    </group>
  )
}
