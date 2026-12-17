/**
 * C · MODULAR WONDER GATE — revision 5: the round-1 budget option under the 14 ft limit.
 * A hire-truss goalpost with fabric tower wraps and a shaped printed fascia carrying the WONDERVERSE
 * light-box with the event line beneath it, over an 8–10 ft clear passage, and the round-1 entry
 * lanes with QR pedestals in front. The gate opening is carried on to the hall entrance line as an
 * enclosed modular tunnel: box-truss portal frames inside printed fabric walls under a solid roof,
 * with glowing portholes and an LED ring on every frame. Mascots are 2.5D relief standees.
 */
import { useMemo } from 'react'
import { layoutC } from '../../lib/portalMath'
import { logoC, fairLineC } from '../../lib/typeMetrics'
import { paint, neon, metal, opal } from '../../lib/materials'
import { fasciaTexture, wrapTexture, tunnelTexture } from '../../lib/textures'
import { FONT_JSON, extrude, shapeFromPts, tubeThrough } from '../kit/geometry'
import { K, Part, LetterRow, Planet, Star, Truss, BaseFrame, Slab, Wing } from '../kit/parts'
import { TrussExit, EntryLanes, WonderPath, PhotoSpot, LightingRig } from './Shared'
import { Cosmo, Pixel, Bolt, Bubbles, Relief } from '../mascots/Mascots'
import { PALETTE as P } from '../../config/palette'

const RIB_COLORS = [P.magenta, P.sunshineYellow, P.neonTeal, P.electricBlue]
const RIB_NEON = [P.sunshineYellow, P.magenta, P.cloudWhite, P.neonTeal]

/** Top edge of the fascia: level over the logo box, easing down into gentle waves towards the ends. */
function waveTop(x, H, plateau) {
  const u = Math.max(0, Math.abs(x) - plateau)
  const k = u < 1.4 ? Math.cos(((u / 1.4) * Math.PI) / 2) ** 2 : 0
  return H - 0.3 + 0.3 * k + 0.05 * Math.sin(x * 2.1) * (1 - k)
}

function Fascia({ lay, logo }) {
  const W = lay.fasciaW
  const H = lay.fasciaH
  const plateau = logo.boxW / 2 + 0.15
  const { geo, top, mat } = useMemo(() => {
    const n = 140
    const top = Array.from({ length: n + 1 }, (_, i) => {
      const x = W / 2 - (W * i) / n
      return [x, waveTop(x, H, plateau)]
    })
    const c = 0.14
    const pts = [[-W / 2, c], [-W / 2 + c, 0], [W / 2 - c, 0], [W / 2, c], ...top]
    const geo = extrude(shapeFromPts(pts), 0.08, 0.012, 2)
    const t = fasciaTexture(W, H).clone()
    t.repeat.set(1 / W, 1 / H)
    t.offset.set(0.5, 0)
    t.needsUpdate = true
    const mat = paint('#ffffff', 0.35).clone()
    mat.map = t
    return { geo, top, mat }
  }, [W, H, plateau])
  const edge = top.map(([x, y]) => [x, y - 0.05, 0.05])
  return (
    <group position={[0, lay.fasciaBottom, lay.fz]}>
      <K kind="graphics">
        <mesh geometry={geo} material={[mat, paint(P.deepNavy, 0.5)]} castShadow receiveShadow />
      </K>
      <K kind="lighting">
        <mesh geometry={tubeThrough(`c4-wave:${W.toFixed(2)}:${H.toFixed(2)}:${plateau.toFixed(2)}`, edge, 0.025)} material={neon(P.neonTeal)} />
        <mesh position={[0, 0.05, 0.05]} rotation={[0, 0, Math.PI / 2]} material={neon(P.sunshineYellow)}>
          <capsuleGeometry args={[0.025, W - 0.5, 6, 12]} />
        </mesh>
      </K>
    </group>
  )
}

function LogoBox({ lay, logo, fair }) {
  const z = lay.fz
  const room = lay.top - logo.y // centre of the box to the overall height
  const dia = Math.min(0.9, logo.boxH + 0.05, room * 1.6)
  const starR = Math.min(0.32, room * 0.75)
  return (
    <group>
      <K kind="lettering">
        <Slab w={logo.boxW} h={logo.boxH} depth={0.3} r={Math.min(0.22, logo.boxH * 0.3)} material={paint(P.deepNavy, 0.7)} position={[0, logo.y, z + 0.19]} />
        <LetterRow text="WONDERVERSE" cap={logo.letter} depth={0.12} sides={[P.magenta, P.sunshineYellow, P.neonTeal, P.electricBlue, P.coralOrange, P.cosmicPurple]} position={[-logo.w / 2, logo.y - logo.letter / 2, z + 0.4]} />
        <LetterRow text="HITEX KIDS' FAIR 2027" cap={fair.letter} depth={0.03} sides={[P.sunshineYellow]} position={[-fair.width / 2, fair.y, z + 0.07]} bevel={0.004} />
      </K>
      <K kind="lighting">
        <mesh position={[0, logo.y, z + 0.035]} material={neon(P.magenta, 0.6, 3)}>
          <boxGeometry args={[logo.boxW + 0.12, logo.boxH + 0.12, 0.02]} />
        </mesh>
      </K>
      <K kind="sculpture">
        <Planet dia={dia} position={[-logo.boxW / 2 - dia * 0.3, logo.y, z + 0.32]} bands={[P.coralOrange, P.sunshineYellow, '#ffb08a']} ringColor={P.neonTeal} seed={4} />
        <Star r={starR} position={[logo.boxW / 2 + starR * 0.6, logo.y + 0.05, z + 0.3]} rotation={[0, 0, 0.25]} />
      </K>
    </group>
  )
}

function Towers({ d, lay }) {
  const h = lay.towerTop - 0.1
  const tw = d.towerWidth
  return (
    <K kind="graphics">
      {[-1, 1].map((s) => {
        const map = wrapTexture(s < 0 ? P.magenta : P.electricBlue, s < 0 ? P.cosmicPurple : P.neonTeal)
        return (
          <group key={s} position={[s * lay.towerX, 0, 0]}>
            <mesh position={[0, h / 2 + 0.1, 0]} castShadow receiveShadow>
              <boxGeometry args={[tw, h - 0.1, tw]} />
              <meshStandardMaterial map={map} roughness={0.85} />
            </mesh>
            {[0.05, h + 0.05].map((y) => (
              <mesh key={y} position={[0, y, 0]} material={paint(P.deepNavy, 0.5)} castShadow>
                <boxGeometry args={[tw + 0.06, 0.1, tw + 0.06]} />
              </mesh>
            ))}
          </group>
        )
      })}
    </K>
  )
}

function Goalpost({ lay }) {
  const T = lay.trussW
  const legH = lay.headerY + T - 0.08
  const headerLen = 2 * lay.towerX + T
  const fz = lay.fz
  return (
    <K kind="structure">
      {[-1, 1].map((s) => (
        <group key={s}>
          <Truss len={legH} position={[s * lay.towerX, 0.08, 0]} />
          <BaseFrame position={[s * lay.towerX, 0, 0]} w={1.0} d={1.0} />
        </group>
      ))}
      <Truss len={headerLen} position={[-headerLen / 2, lay.headerY + T / 2, 0]} rotation={[0, 0, -Math.PI / 2]} />
      {/* stand-off brackets carrying the fascia in front of the tower wraps */}
      {Array.from({ length: 7 }, (_, i) => -headerLen / 2 + 0.3 + ((headerLen - 0.6) * i) / 6).map((x) => (
        <mesh key={x} position={[x, lay.headerY + T / 2, (fz + T / 2) / 2]} material={metal('#8e97a6', 0.4)}>
          <boxGeometry args={[0.05, 0.05, fz - T / 2]} />
        </mesh>
      ))}
    </K>
  )
}

/** Skin material for a tunnel face, one texture tile per frame bay. */
function useSkin(kind, along, bay) {
  return useMemo(() => {
    const t = tunnelTexture(kind).clone()
    t.repeat.set(Math.max(1, along / Math.max(1.2, bay)), 1)
    t.needsUpdate = true
    const m = paint('#ffffff', kind === 'outer' ? 0.4 : 0.2).clone()
    m.map = t
    return m
  }, [kind, along, bay])
}

/** The enclosed tunnel: the gate opening carried on to the hall entrance line. */
function Tunnel({ lay }) {
  const t = lay.tunnel
  const r = t.rib
  // walls and roof stop 20 mm inside the first and last frames, so no faces share a plane
  const wz0 = t.z0 - 0.02
  const wz1 = t.z1 + 0.02
  const len = wz0 - wz1
  const roofLen = t.roofZ0 - wz1
  const wallT = t.xo - t.xi
  const outer = useSkin('outer', len, t.frameSpacing)
  const inner = useSkin('inner', len, t.frameSpacing)
  const ceiling = useSkin('ceiling', roofLen, t.frameSpacing)
  const navy = paint(P.deepNavy, 0.55)
  const roofTop = paint('#2a2f63', 0.5)
  const legH = t.yc - r.in
  const fullW = 2 * (t.xo + r.out)
  const ribH = t.yr + r.out - (t.yc - r.in)
  return (
    <group>
      <K kind="graphics">
        {[-1, 1].map((s) => (
          // box faces: +x, −x, +y, −y, +z, −z (outer face is +x on the right wall, −x on the left)
          <mesh key={s} position={[s * (t.xi + wallT / 2), t.yc / 2, (wz0 + wz1) / 2]} material={s > 0 ? [outer, inner, navy, navy, navy, navy] : [inner, outer, navy, navy, navy, navy]} castShadow receiveShadow>
            <boxGeometry args={[wallT, t.yc, len]} />
          </mesh>
        ))}
        <mesh position={[0, (t.yc + t.yr) / 2, (t.roofZ0 + wz1) / 2]} material={[navy, navy, roofTop, ceiling, navy, navy]} castShadow receiveShadow>
          <boxGeometry args={[2 * t.xo, t.yr - t.yc, roofLen]} />
        </mesh>
      </K>
      {/* portal frames: proud of the walls and roof, in spectrum colours, LED on the inner edge */}
      {t.frameZs.map((z, i) => {
        const col = RIB_COLORS[i % RIB_COLORS.length]
        const nc = RIB_NEON[i % RIB_NEON.length]
        const zf = z + r.d / 2 + 0.012
        return (
          <group key={z} position={[0, 0, z]}>
            <K kind="cladding">
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * (t.xi - r.in + (t.xo + r.out - t.xi + r.in) / 2), legH / 2, 0]} material={paint(col, 0.6)} castShadow receiveShadow>
                  <boxGeometry args={[t.xo + r.out - t.xi + r.in, legH, r.d]} />
                </mesh>
              ))}
              <mesh position={[0, t.yc - r.in + ribH / 2, 0]} material={paint(col, 0.6)} castShadow receiveShadow>
                <boxGeometry args={[fullW, ribH, r.d]} />
              </mesh>
            </K>
            <K kind="lighting">
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * (t.xi - r.in + 0.05), (0.3 + legH - 0.05) / 2, zf - z]} material={neon(nc)}>
                  <capsuleGeometry args={[0.022, legH - 0.35, 6, 10]} />
                </mesh>
              ))}
              <mesh position={[0, t.yc - r.in + 0.05, zf - z]} rotation={[0, 0, Math.PI / 2]} material={neon(nc)}>
                <capsuleGeometry args={[0.022, 2 * (t.xi - r.in) - 0.1, 6, 10]} />
              </mesh>
            </K>
          </group>
        )
      })}
      {/* portholes through the walls, glowing from inside; teal rims outside */}
      {t.portholes.flatMap((z) =>
        [-1, 1].map((s) => (
          <group key={`${z}${s}`} position={[s * (t.xi + wallT / 2), t.portholeY, z]}>
            <K kind="lighting">
              <mesh rotation={[0, 0, Math.PI / 2]} material={opal('#eaf7ff', '#bff3ff', 0.25, 2.2)}>
                <cylinderGeometry args={[t.portholeR, t.portholeR, wallT + 0.02, 40]} />
              </mesh>
            </K>
            <K kind="cladding">
              {[-1, 1].map((f) => (
                <mesh key={f} position={[f * (wallT / 2 + 0.012), 0, 0]} rotation={[0, Math.PI / 2, 0]} material={f === s ? neon(P.neonTeal) : paint(P.cosmicPurple, 0.6)}>
                  <torusGeometry args={[t.portholeR + 0.03, 0.03, 10, 40]} />
                </mesh>
              ))}
            </K>
          </group>
        )),
      )}
      {/* a runway of light along the ceiling */}
      <K kind="lighting">
        <mesh position={[0, t.yc - 0.03, (t.roofZ0 + wz1) / 2]} rotation={[Math.PI / 2, 0, 0]} material={neon(P.sunshineYellow)}>
          <capsuleGeometry args={[0.022, roofLen - 0.6, 6, 10]} />
        </mesh>
      </K>
    </group>
  )
}

export default function ModularGate({ d }) {
  const lay = useMemo(() => layoutC(d), [d])
  const logo = useMemo(() => logoC(FONT_JSON, lay), [lay])
  const fair = useMemo(() => fairLineC(FONT_JSON, lay), [lay])
  const fz = lay.fz
  const reliefZ = lay.reliefZ
  const cosmoX = -(lay.mascotX + 2.1)
  const boltX = lay.exitX + lay.exitHalf + 0.9
  const fixtures = useMemo(
    () => [
      { position: [-3.2, 0, 7], target: [-1.5, logo.y, fz], color: '#fff1dc', intensity: 150 },
      { position: [3.2, 0, 7], target: [1.5, logo.y, fz], color: '#fff1dc', intensity: 150 },
      { position: [-lay.towerX - 1.6, 0, 3], target: [-lay.towerX, 1.8, 0], color: P.magenta, intensity: 80 },
      { position: [lay.towerX + 1.6, 0, 3], target: [lay.towerX, 1.8, 0], color: P.neonTeal, intensity: 80 },
      { position: [-lay.tunnel.xo - 2.2, 0, lay.tunnel.z0 - 2], target: [-lay.tunnel.xo, 1.4, lay.tunnel.z0 - 4], color: P.cosmicPurple, intensity: 70 },
      { position: [lay.tunnel.xo + 2.2, 0, lay.tunnel.z0 - 2], target: [lay.tunnel.xo, 1.4, lay.tunnel.z0 - 4], color: P.electricBlue, intensity: 70 },
      { position: [cosmoX + 1.4, 0, reliefZ + 3], target: [cosmoX, 1.4, reliefZ], color: '#ffd8b0', intensity: 70, angle: 0.3 },
      { position: [lay.exitX - 1.8, 0, 2.6], target: [lay.exitX, d.exitClearHeight, 0], color: '#bff7f0', intensity: 70 },
      { position: [lay.exitX + 1.8, 0, 2.6], target: [boltX, 1.4, 0.9], color: '#ffe3a6', intensity: 60 },
    ],
    [lay, logo.y, d.exitClearHeight, fz, cosmoX, reliefZ, boltX],
  )
  return (
    <group>
      <Part id="goalpost" explode={[0, 0, -1.2]}>
        <Goalpost lay={lay} />
      </Part>
      <Part id="towers" explode={[0, 0, 1.6]}>
        <Towers d={d} lay={lay} />
      </Part>
      <Part id="fascia" explode={[0, 2.2, 2.2]}>
        <Fascia lay={lay} logo={logo} />
        <LogoBox lay={lay} logo={logo} fair={fair} />
      </Part>
      <Part id="tunnel" explode={[0, 1.6, -1.2]}>
        <Tunnel lay={lay} />
      </Part>
      <Wing>
        <Part id="cosmo" explode={[-1.2, 0, 2]}>
          <K kind="sculpture">
            <Relief position={[cosmoX, 0, reliefZ]} rotation={[0, 0.3, 0]} height={2.4}>
              <Cosmo />
            </Relief>
          </K>
        </Part>
        <Part id="pixel" explode={[-1, 0, 2]}>
          <K kind="sculpture">
            <Relief position={[-lay.mascotX, 0, reliefZ]} rotation={[0, 0.2, 0]} height={2.2}>
              <Pixel />
            </Relief>
          </K>
        </Part>
        <Part id="bubbles" explode={[1, 0, 2]}>
          <K kind="sculpture">
            <Relief position={[lay.mascotX, 0, reliefZ]} rotation={[0, -0.2, 0]} height={2.0}>
              <Bubbles />
            </Relief>
          </K>
        </Part>
        <Part id="bolt" explode={[1.5, 0, 2]}>
          <K kind="sculpture">
            <Relief position={[boltX, 0, 0.9]} rotation={[0, -0.3, 0]} height={2.0}>
              <Bolt point={-1} />
            </Relief>
          </K>
        </Part>
        <PhotoSpot position={[cosmoX + 0.3, reliefZ + 2.6]} />
        <TrussExit x={lay.exitX} w={d.exitClearWidth} h={d.exitClearHeight} />
      </Wing>
      {/* checking lanes in front of the gate, floor from the approach through the tunnel to the hall entrance line */}
      <EntryLanes clearWidth={d.clearWidth} frontZ={lay.frontZ} />
      <WonderPath width={d.clearWidth + 0.6} z0={lay.hallZ + 0.02} z1={lay.frontZ + 12.6} />
      <LightingRig fixtures={fixtures} />
    </group>
  )
}
