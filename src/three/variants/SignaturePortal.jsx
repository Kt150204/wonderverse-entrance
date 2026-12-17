/**
 * A · SIGNATURE PORTAL (recommended) — revision 5: the round-1 design under the 14 ft limit.
 * Telescoping squircle arch layers in the spectrum colours, the WONDERVERSE logo crest with a
 * ringed-planet "O" on the front layer's crown, planet pylon + orbit wall + COSMO photo spot on the
 * left, PIXEL and BUBBLES on the front plinths, the exit gate with BOLT on the right and the round-1
 * entry lanes with QR pedestals in front. The innermost layer is carried on to the hall entrance line
 * as an enclosed arched vault: spectrum ribs of the same opening under a printed fabric skin (a starry
 * sky inside), ending in a frame at the hall. The 8–10 ft clear passage stays free all the way.
 */
import { useMemo } from 'react'
import { layoutA, vaultProfile } from '../../lib/portalMath'
import { logoA, fairLineA } from '../../lib/typeMetrics'
import { paint, neon, metal, frp, opal } from '../../lib/materials'
import { starfieldTexture, rearGraphicTexture, datePanelTexture } from '../../lib/textures'
import { FONT_JSON, extrude, shapeFromPts, starPts, ringSectorGeometry, tubeThrough, archGeometry, archNeonGeometry } from '../kit/geometry'
import { ArchFrame, K, Part, LetterRow, Planet, Star, Truss, BaseFrame, Slab, Wing } from '../kit/parts'
import { ExitGate, EntryLanes, WonderPath, PhotoSpot, LightingRig, MascotPlinth, TunnelSkin } from './Shared'
import { Cosmo, Pixel, Bubbles } from '../mascots/Mascots'
import { PALETTE as P } from '../../config/palette'

const FACES = [P.deepNavy, P.magenta, P.cosmicPurple, P.electricBlue, P.neonTeal]
const RETURNS = [P.magenta, P.cosmicPurple, P.electricBlue, P.neonTeal, P.electricBlue]
const NEONS = [P.sunshineYellow, P.cloudWhite, P.neonTeal, P.magenta, P.sunshineYellow]
const SIDES = [P.magenta, P.sunshineYellow, P.neonTeal, P.electricBlue, P.coralOrange, P.cosmicPurple]
const RIBS = [P.magenta, P.cosmicPurple, P.electricBlue, P.neonTeal, P.sunshineYellow]
const RIB_NEON = [P.sunshineYellow, P.neonTeal, P.magenta, P.sunshineYellow, P.magenta]
const CREST_D = 0.26

/** Logo crest outline: the underside follows the front layer's opening, the top is level with rounded corners. */
function crestShape(crest, c, rr = 0.26) {
  const pts = []
  for (let i = 0; i <= 48; i++) {
    const x = -c + (2 * c * i) / 48
    pts.push([x, crest.bottomAt(x)])
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    pts.push([c - rr + Math.cos(a) * rr, crest.top - rr + Math.sin(a) * rr])
  }
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI / 2 + (i / 8) * (Math.PI / 2)
    pts.push([-c + rr + Math.cos(a) * rr, crest.top - rr + Math.sin(a) * rr])
  }
  return pts
}

function Crown({ d, lay }) {
  const front = lay.front
  const k = lay.crest
  const logo = logoA(FONT_JSON, d, lay)
  const fair = fairLineA(FONT_JSON, lay, logo.half)
  const c = logo.half
  const zc = front.z + front.thickness / 2 + CREST_D / 2 + 0.005 // the crest stands on the front layer's face
  const zf = CREST_D / 2 // crest front face (local)
  const crest = useMemo(() => {
    const pts = crestShape(k, c)
    return { geo: extrude(shapeFromPts(pts), CREST_D, 0.03, 3), edge: pts.slice(49).map(([x, y]) => [x, y, zf + 0.012]) }
  }, [k, c, zf])
  const L = logo.letter
  const xW = logo.x0
  const xO = xW + logo.w + logo.gap + logo.planet / 2
  const xRest = xW + logo.w + logo.gap + logo.planet + logo.gap
  const pw = k.plinthW
  const pd = front.thickness + 0.5
  return (
    <group>
      <group position={[0, 0, zc]}>
        <K kind="cladding">
          <mesh geometry={crest.geo} material={[paint(P.deepNavy, 0.7), paint(P.magenta, 0.7)]} castShadow receiveShadow />
        </K>
        <K kind="lighting">
          <mesh geometry={tubeThrough(`crest5-neon:${c.toFixed(3)}:${k.top.toFixed(3)}:${k.bottom.toFixed(3)}`, crest.edge, 0.03, false, 0)} material={neon(P.magenta)} />
        </K>
        <K kind="lettering">
          <LetterRow text="W" cap={L} depth={0.16} sides={[P.magenta]} position={[xW, k.baseline, zf + 0.08]} />
          <LetterRow text="NDERVERSE" cap={L} depth={0.16} sides={SIDES.slice(1)} position={[xRest, k.baseline, zf + 0.08]} />
          <LetterRow text="THE" cap={k.theCap} depth={0.1} sides={[P.magenta]} face={opal(P.sunshineYellow, P.sunshineYellow, 0.12, 1.5)} position={[-c + 0.36, k.top + 0.005, 0]} />
          {fair.onCrest && <LetterRow text="HITEX KIDS' FAIR 2027" cap={fair.letter} depth={0.05} sides={[P.sunshineYellow]} position={[-fair.width / 2, k.fairBase, zf + 0.025]} bevel={0.005} />}
        </K>
        <K kind="sculpture">
          <Planet dia={logo.planet} position={[xO, k.baseline + L / 2, zf + 0.14]} bands={[P.sunshineYellow, P.coralOrange, '#ffe9a6', '#ffb347']} ringColor={P.neonTeal} ringTilt={[0.25, 0, 0.38]} ring={1.55} seed={4} ringGlow />
          <Star r={k.starR} position={[c - 0.5, k.starY, 0]} rotation={[0, 0, 0.2]} glow />
        </K>
      </group>
      {!fair.onCrest && (
        <K kind="lettering">
          {fair.parts.map((t, i) => {
            const cx = (i ? 1 : -1) * (front.innerHalf + pw / 2)
            return <LetterRow key={t} text={t} cap={fair.letter} depth={0.04} sides={[P.sunshineYellow]} position={[cx - fair.widths[i] / 2, (0.45 - fair.letter) / 2, front.z + pd / 2 + 0.02]} bevel={0.004} />
          })}
        </K>
      )}
    </group>
  )
}

/** Planet pylon (round 1), scaled to stay under 14 ft with the planet on top. */
function Pylon({ d, x, z }) {
  const H = d.towerHeight
  const geo = useMemo(() => {
    const b = 0.72
    const t = 0.42
    const pts = [[b, 0]]
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI
      pts.push([Math.cos(a) * t, H - t + Math.sin(a) * t])
    }
    pts.push([-b, 0])
    const holes = [0.34, 0.52, 0.7].map((f, i) => starPts(0.2 - i * 0.02, 0.09, 5).map(([sx, sy]) => [sx, sy + H * f]))
    return extrude(shapeFromPts(pts, holes), 0.55, 0.03, 3)
  }, [H])
  const edge = (s) => [
    [s * 0.62, 0.45, 0.3],
    [s * 0.34, H - 0.45, 0.3],
  ]
  const moonArm = [
    [-0.3, H * 0.6, 0],
    [-0.85, H * 0.66, 0.05],
    [-1.25, H * 0.76, 0.1],
  ]
  return (
    <group position={[x, 0, z]}>
      <K kind="cladding">
        <mesh geometry={geo} material={[paint(P.cosmicPurple, 0.65), paint(P.magenta, 0.65)]} castShadow receiveShadow />
        <mesh position={[0, 0.2, 0]} material={paint(P.deepNavy, 0.5)} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.4, 0.95]} />
        </mesh>
      </K>
      <K kind="lighting">
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={tubeThrough(`pylon5-edge:${s}:${H}`, edge(s), 0.03, false, 0)} material={neon(P.neonTeal)} />
        ))}
      </K>
      <K kind="structure">
        <Truss len={H + 0.1} position={[0, 0.1, 0]} w={0.22} />
        <BaseFrame position={[0, 0, 0]} w={1.6} d={0.85} />
      </K>
      <K kind="sculpture">
        <mesh position={[0, H + 0.02, 0]} material={metal('#8f98a8', 0.35)}>
          <cylinderGeometry args={[0.1, 0.14, 0.3, 20]} />
        </mesh>
        <Planet dia={d.planetDia} position={[0, H + d.planetDia / 2 + 0.12, 0]} bands={[P.electricBlue, P.neonTeal, '#7fd8ff', P.cosmicPurple]} ringColor={P.sunshineYellow} ringTilt={[0.42, 0.2, -0.35]} ring={1.58} seed={8} />
        <mesh geometry={tubeThrough(`moon5-arm:${H}`, moonArm, 0.032)} material={metal('#c9d0db', 0.3)} />
        <mesh position={[-1.4, H * 0.78, 0.1]} material={frp('#e9ecf5')} castShadow>
          <sphereGeometry args={[0.28, 40, 28]} />
        </mesh>
      </K>
    </group>
  )
}

function OrbitWall({ cx, cz }) {
  const r = 2.7
  const a0 = 0.42
  const a1 = Math.PI - 0.42
  const geo = ringSectorGeometry(r, r - 0.22, a0, a1, 1.45, 0.03, 64)
  const date = datePanelTexture()
  const th = 0.9
  const px = cx + Math.cos(th) * (r - 0.3)
  const pz = cz - Math.sin(th) * (r - 0.3)
  const yaw = Math.atan2(-Math.cos(th), Math.sin(th))
  const topEdge = Array.from({ length: 33 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / 32
    return [cx + Math.cos(a) * (r - 0.11), 1.47, cz - Math.sin(a) * (r - 0.11)]
  })
  return (
    <group>
      <K kind="cladding">
        <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.725, cz]} material={[paint(P.electricBlue, 0.6), paint(P.deepNavy, 0.5)]} castShadow receiveShadow />
      </K>
      <K kind="lighting">
        <mesh geometry={tubeThrough(`orbitwall-top:${cx.toFixed(2)}`, topEdge, 0.03)} material={neon(P.sunshineYellow)} />
      </K>
      <K kind="graphics">
        <Slab w={2.3} h={0.86} depth={0.05} r={0.06} material={paint(P.cloudWhite, 0.4)} position={[px, 0.82, pz]} rotation={[0, yaw, 0]} />
        <mesh position={[px + Math.sin(yaw) * 0.03, 0.82, pz + Math.cos(yaw) * 0.03]} rotation={[0, yaw, 0]}>
          <planeGeometry args={[2.2, 0.82]} />
          <meshStandardMaterial map={date} roughness={0.55} />
        </mesh>
      </K>
      <K kind="sculpture">
        <Star r={0.2} position={[cx + Math.cos(2.2) * (r - 0.11), 1.72, cz - Math.sin(2.2) * (r - 0.11)]} glow />
      </K>
    </group>
  )
}

/**
 * The arched vault to the hall: slim ribs in the innermost layer's opening (spectrum faces, LED on the
 * inner edge), a stretch-fabric skin on the ribs' mid-line, and a light runway along the crown.
 * Every rib stands on its own base plates; nothing is fixed to the building.
 */
function Vault({ lay }) {
  const v = lay.vault
  const rib = lay.rib
  const geo = archGeometry(rib, 0.02)
  const neonGeo = archNeonGeometry(rib, 0.07, 0.022)
  const prof = useMemo(() => vaultProfile(lay.inner, v.skin.off), [lay.inner, v.skin.off])
  const len = v.z0 - v.z1
  return (
    <group>
      <TunnelSkin id={`vaultA:${prof.length}:${v.skin.innerHalf.toFixed(3)}:${v.skinTop.toFixed(3)}`} pts={prof} z0={v.z0 - 0.01} z1={v.z1 + 0.02} bay={v.ribSpacing || 1.5} />
      {v.ribZs.map((z, k) => (
        <group key={k} position={[0, 0, z]}>
          <K kind="cladding">
            <mesh geometry={geo} material={[paint(RIBS[k % RIBS.length], 0.6), paint(P.deepNavy, 0.6)]} castShadow receiveShadow />
          </K>
          <K kind="lighting">
            <mesh geometry={neonGeo} material={neon(RIB_NEON[k % RIB_NEON.length])} position={[0, 0, rib.thickness / 2 + 0.02]} />
          </K>
          <K kind="structure">
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * v.baseX, 0.04, 0]} material={metal('#3d4658', 0.55)} castShadow>
                <boxGeometry args={[0.36, 0.08, 0.5]} />
              </mesh>
            ))}
          </K>
        </group>
      ))}
      <K kind="lighting">
        <mesh position={[0, v.skinTop - 0.05, (v.z0 + v.z1) / 2]} rotation={[Math.PI / 2, 0, 0]} material={neon(P.sunshineYellow)}>
          <capsuleGeometry args={[0.022, len - 0.6, 6, 10]} />
        </mesh>
      </K>
    </group>
  )
}

export default function SignaturePortal({ d }) {
  const lay = useMemo(() => layoutA(d), [d])
  const n = lay.layers.length
  const front = lay.front
  const starfield = starfieldTexture(P.deepNavy, 3)
  const rear = rearGraphicTexture()
  const cosmo = [lay.pylonX + 0.35, 1.55]
  const fz = front.z
  const W2 = d.clearWidth / 2
  const crestMid = (lay.crest.bottom + lay.crest.top) / 2
  const fixtures = useMemo(
    () => [
      { position: [-(W2 + 1.1), 0, lay.frontZ + 5.5], target: [-1.6, crestMid - 0.6, fz], color: '#fff1dc', intensity: 130 },
      { position: [W2 + 1.1, 0, lay.frontZ + 5.5], target: [1.6, crestMid - 0.6, fz], color: '#fff1dc', intensity: 130 },
      { position: [-(W2 + 1.6), 0, lay.frontZ + 11], target: [0, crestMid, fz], color: '#ffffff', intensity: 170, angle: 0.22 },
      { position: [W2 + 1.6, 0, lay.frontZ + 11], target: [0, crestMid, fz], color: '#ffffff', intensity: 170, angle: 0.22 },
      { position: [-lay.portalHalf - 0.4, 0, lay.frontZ + 2.2], target: [-lay.portalHalf + 0.5, 2.8, fz], color: P.magenta, intensity: 85 },
      { position: [lay.portalHalf + 0.4, 0, lay.frontZ + 2.2], target: [lay.portalHalf - 0.5, 2.8, fz], color: P.neonTeal, intensity: 85 },
      { position: [-lay.rib.outerHalf - 2.0, 0, lay.backZ - 2], target: [-lay.rib.outerHalf, 1.6, lay.backZ - 4.5], color: P.cosmicPurple, intensity: 70 },
      { position: [lay.rib.outerHalf + 2.0, 0, lay.backZ - 2], target: [lay.rib.outerHalf, 1.6, lay.backZ - 4.5], color: P.electricBlue, intensity: 70 },
      { position: [lay.pylonX + 1.8, 0, 1.0], target: [lay.pylonX, d.towerHeight + 0.5, -0.6], color: '#c9b8ff', intensity: 95, angle: 0.3 },
      { position: [lay.exitX - 1.9, 0, 2.6], target: [lay.exitX, 2.8, 0], color: '#bff7f0', intensity: 75 },
    ],
    [lay, fz, d.towerHeight, W2, crestMid],
  )
  return (
    <group>
      {/* telescoping squircle arch layers */}
      {lay.layers.map((L, i) => (
        <Part key={`${i}:${n}`} id={`portal-${i}`} explode={[0, 0, ((n - 1) / 2 - i) * 1.7]}>
          <ArchFrame L={L} face={FACES[i]} returns={RETURNS[i]} neonColor={NEONS[i]} faceMap={i === 0 ? starfield : null} neonEdge={i === 0 ? 'outer' : 'inner'} lift={i === 0 ? 1.0 : 0.6} />
        </Part>
      ))}
      <Part id="crown" explode={[0, 1.8, ((n - 1) / 2) * 1.7 + 1.0]}>
        <Crown d={d} lay={lay} />
      </Part>
      {/* shoulder stars on the front layer */}
      <Part id="portal-0" explode={[0, 0, ((n - 1) / 2) * 1.7]}>
        <K kind="sculpture">
          {[-1, 1].map((s) => (
            <Star key={s} r={0.24} depth={0.08} position={[s * (front.innerHalf + (front.outerHalf - front.innerHalf) / 2), front.spring + front.innerRise * 0.42, fz + front.thickness / 2 + 0.05]} rotation={[0, 0, s * 0.25]} color={s < 0 ? P.sunshineYellow : P.neonTeal} glow />
          ))}
        </K>
      </Part>

      {/* the innermost layer carried on to the hall entrance line as an enclosed vault */}
      <Part id="vault" explode={[0, 1.4, -1.2]}>
        <Vault lay={lay} />
      </Part>
      <Part id="hallframe" explode={[0, 0, -2.4]}>
        <ArchFrame L={lay.end} face={P.magenta} returns={P.deepNavy} neonColor={P.sunshineYellow} backMap={rear} backSize={[lay.end.band * 0.84 * 4, lay.end.band * 0.84]} lift={0.8} />
      </Part>

      {/* left wing: planet pylon, orbit wall, COSMO photo spot */}
      <Wing>
        <Part id="pylon" explode={[-2.6, 0, -0.5]}>
          <Pylon d={d} x={lay.pylonX} z={-0.6} />
        </Part>
        <Part id="photowall" explode={[-2.2, 0, 1.2]}>
          <OrbitWall cx={cosmo[0]} cz={cosmo[1]} />
        </Part>
        <Part id="cosmo" explode={[-1.4, 0, 2.6]}>
          <K kind="sculpture">
            <MascotPlinth position={[cosmo[0], 0, cosmo[1]]} />
            <Cosmo position={[cosmo[0], 0.35, cosmo[1]]} rotation={[0, 0.35, 0]} />
          </K>
        </Part>
        <PhotoSpot position={[lay.pylonX + 2.6, lay.frontZ + 6.6]} />

        {/* mascots on plinths beside the front layer, outside the passage */}
        <Part id="pixel" explode={[-1.6, 0, 2.2]}>
          <K kind="sculpture">
            <Slab w={1.35} h={1.3} depth={0.45} r={0.08} material={paint(P.deepNavy, 0.5)} rotation={[-Math.PI / 2, 0, 0]} position={[-lay.mascotX, 0.225, fz + 0.45]} />
            <Pixel position={[-lay.mascotX, 0.45, fz + 0.45]} rotation={[0, 0.35, 0]} />
          </K>
        </Part>
        <Part id="bubbles" explode={[1.6, 0, 2.2]}>
          <K kind="sculpture">
            <Slab w={1.35} h={1.3} depth={0.45} r={0.08} material={paint(P.deepNavy, 0.5)} rotation={[-Math.PI / 2, 0, 0]} position={[lay.mascotX, 0.225, fz + 0.45]} />
            <Bubbles position={[lay.mascotX, 0.42, fz + 0.45]} rotation={[0, -0.35, 0]} />
          </K>
        </Part>
      </Wing>

      {/* exit gate, BOLT on his own plinth */}
      <ExitGate layers={lay.exit} x={lay.exitX} boltX={lay.boltX} />

      {/* checking lanes in front of the portal, floor from the approach to the hall entrance line, lighting */}
      <EntryLanes clearWidth={d.clearWidth} frontZ={lay.frontZ} />
      <WonderPath width={d.clearWidth + 1} z0={lay.hallZ + 0.02} z1={lay.frontZ + 12} />
      <LightingRig fixtures={fixtures} />
    </group>
  )
}
