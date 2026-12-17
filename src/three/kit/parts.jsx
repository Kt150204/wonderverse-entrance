/**
 * PARTS KIT — reusable building blocks shared by all three design variations.
 *   <Part>   selectable component (click → component sheet), outlined on hover/selection,
 *            moves along its explode vector in the exploded view.
 *   <K>      material-visibility class wrapper.
 */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Select } from '@react-three/postprocessing'
import { useStore } from '../../state/store'
import { anim, isShown } from '../../lib/anim'
import { paint, metal, neon, opal, frp, matt, lens, screen } from '../../lib/materials'
import { planetTexture, barrierTexture, scannerTexture } from '../../lib/textures'
import { archGeometry, archNeonGeometry, archOuterNeonGeometry, trussGeometry, letterGeometries, textGeometry, ringSectorGeometry, slabGeometry, starGeometry, tubeThrough, FONT } from './geometry'
import { CAP } from '../../lib/typeMetrics'
import { superArch } from '../../lib/portalMath'
import { PALETTE as P } from '../../config/palette'

/* ---------------------------------------------------------------- selection & visibility */

export function Part({ id, explode = [0, 0, 0], position = [0, 0, 0], rotation, scale, children }) {
  const ref = useRef()
  const select = useStore((s) => s.select)
  const setHovered = useStore((s) => s.setHovered)
  const active = useStore((s) => s.selected === id || s.hovered === id)
  useFrame(() => {
    const k = anim.explode
    ref.current?.position.set(position[0] + explode[0] * k, position[1] + explode[1] * k, position[2] + explode[2] * k)
  })
  return (
    <group
      ref={ref}
      name={id}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={(e) => {
        if (e.delta > 6 || !isShown(e.object) || useStore.getState().designOnly) return
        e.stopPropagation()
        select(id)
      }}
      onPointerOver={(e) => {
        if (!isShown(e.object) || useStore.getState().designOnly) return
        e.stopPropagation()
        setHovered(id)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(null)
        document.body.style.cursor = ''
      }}
    >
      <Select enabled={active}>{children}</Select>
    </group>
  )
}

/** Applies part of the exploded-view offset to a sub-assembly (e.g. cladding lifting off its truss). */
export function Ex({ v, children }) {
  const ref = useRef()
  useFrame(() => ref.current?.position.set(v[0] * anim.explode, v[1] * anim.explode, v[2] * anim.explode))
  return <group ref={ref}>{children}</group>
}

/** Side-wing elements (pylon, photo wall, exit, mascots beside the portal): left out of the side elevation so the extension reads clearly. */
export function Wing({ children }) {
  const side = useStore((s) => s.view === 'side')
  return <group visible={!side}>{children}</group>
}

export function K({ kind, children }) {
  const hidden = useStore((s) => s.hidden[kind])
  return <group visible={!hidden}>{children}</group>
}

/* ---------------------------------------------------------------- structure */

export function Truss({ len, position = [0, 0, 0], rotation, w = 0.29 }) {
  const geo = trussGeometry(len, w)
  return <mesh geometry={geo} material={metal('#c4cad4', 0.32)} position={position} rotation={rotation} castShadow />
}

/** MS base frame with two concrete ballast blocks (hidden inside plinths). */
export function BaseFrame({ position = [0, 0, 0], w = 1.4, d = 0.9 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} material={metal('#3d4658', 0.55)} castShadow>
        <boxGeometry args={[w, 0.08, d]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * w) / 4, 0.33, 0]} material={matt('#8d8f93', null, 0.95)} castShadow>
          <boxGeometry args={[w / 2 - 0.06, 0.5, d - 0.1]} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------------------------------------------------------------- arch frame */

/**
 * One portal layer: bevelled CNC-profile arch (face colour + contrasting returns),
 * LED neon on the inner edge, plinths at its feet, and the concealed structure.
 */
export function ArchFrame({ L, face, returns, neonColor, plinth = P.deepNavy, plinthH = 0.45, faceMap = null, backMap = null, backSize = null, neonEdge = 'inner', lift = 1.4 }) {
  const geo = archGeometry(L)
  const neonGeo = neonEdge === 'outer' ? archOuterNeonGeometry(L) : archNeonGeometry(L)
  const faceMat = useMemo(() => {
    if (!faceMap) return paint(face)
    const m = paint(face).clone()
    m.map = faceMap
    m.color.set('#ffffff')
    return m
  }, [face, faceMap])
  const legX = (L.innerHalf + L.outerHalf) / 2
  const band = L.outerHalf - L.innerHalf
  const spine = useMemo(() => {
    const mid = superArch((L.innerHalf + L.outerHalf) / 2, L.spring, (L.innerRise + L.outerRise) / 2, ((L.innerN ?? 3) + (L.outerN ?? 3)) / 2, 28)
    return mid.map(([x, y]) => [x, y, 0])
  }, [L])
  const pw = band + 0.36
  const pd = L.thickness + 0.5
  return (
    <group position={[0, 0, L.z]}>
      <Ex v={[0, lift, 0]}>
      <K kind="cladding">
        <mesh geometry={geo} material={[faceMat, paint(returns)]} castShadow receiveShadow />
      </K>
      <K kind="lighting">
        <mesh geometry={neonGeo} material={neon(neonColor)} position={[0, 0, L.thickness / 2 + 0.03]} />
      </K>
      </Ex>
      <K kind="cladding">
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (L.innerHalf + pw / 2), plinthH / 2, 0]} material={paint(plinth, 0.5)} castShadow receiveShadow>
            <boxGeometry args={[pw, plinthH, pd]} />
          </mesh>
        ))}
      </K>
      <K kind="structure">
        {[-1, 1].map((s) => (
          <group key={s}>
            <Truss len={L.spring - 0.1} position={[s * legX, 0.1, 0]} />
            {/* base frame stays inside the plinth footprint (never wider than the plinth) */}
            <BaseFrame position={[s * (L.innerHalf + pw / 2), 0, 0]} w={Math.min(pw - 0.04, Math.max(1.1, band + 0.2))} d={L.thickness + 0.4} />
          </group>
        ))}
        <mesh geometry={tubeThrough(`spine:${[L.innerHalf, L.outerHalf, L.spring, L.innerRise, L.outerRise, L.innerN ?? 3, L.outerN ?? 3].map((v) => v.toFixed(3)).join(':')}`, spine, 0.07)} material={metal('#59647a', 0.5)} castShadow />
      </K>
      {backMap && (
        <K kind="graphics">
          <mesh position={[0, L.spring + L.innerRise + (L.outerRise - L.innerRise) * 0.5, -L.thickness / 2 - 0.006]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={backSize ?? [L.innerHalf * 1.5, L.innerHalf * 0.375]} />
            <meshStandardMaterial map={backMap} transparent roughness={0.7} />
          </mesh>
        </K>
      )}
    </group>
  )
}

/* ---------------------------------------------------------------- lettering */

/**
 * Dimensional letters: opal acrylic faces, each letter with its own coloured return.
 * `x` is the left edge of the row, baseline at y = 0.
 */
export function LetterRow({ text, cap, depth = 0.16, sides = [P.magenta], face = opal(), position = [0, 0, 0], bevel = 0.012 }) {
  const { items } = letterGeometries(text, cap, depth, bevel)
  return (
    <group position={position}>
      {items.map((it, i) => (
        <mesh key={i} geometry={it.geo} material={[face, paint(sides[i % sides.length], 0.7)]} castShadow />
      ))}
    </group>
  )
}

/**
 * Dimensional letters set along a curve: `pts` runs left → right; the line is centred on the
 * curve's mid-length, each letter centred on the curve and turned to its tangent.
 */
export function ArcText({ text, cap, depth = 0.1, pts, z = 0, tracking = 0, sides = [P.magenta], face = opal(), bevel = 0.01 }) {
  const { items } = letterGeometries(text, cap, depth, bevel)
  const placed = useMemo(() => {
    const cum = [0]
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    const total = cum[cum.length - 1]
    const size = cap / CAP
    const adv = (ch) => ((FONT.data.glyphs[ch]?.ha ?? 0) * size) / FONT.data.resolution
    const chars = [...text]
    const lineW = chars.reduce((w, ch) => w + adv(ch), 0) + tracking * (chars.length - 1)
    const at = (s) => {
      let i = 1
      while (i < cum.length - 1 && cum[i] < s) i++
      const f = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, rot: Math.atan2(y1 - y0, x1 - x0) }
    }
    let s = total / 2 - lineW / 2
    let k = 0
    const out = []
    for (const ch of chars) {
      const a = adv(ch)
      if (ch !== ' ') {
        const it = items[k++]
        out.push({ it, a, i: out.length, ...at(s + a / 2) })
      }
      s += a + tracking
    }
    return out
  }, [items, pts, cap, text, tracking])
  return (
    <group position={[0, 0, z]}>
      {placed.map((p) => (
        <group key={p.i} position={[p.x, p.y, 0]} rotation={[0, 0, p.rot]}>
          <mesh geometry={p.it.geo} position={[-(p.it.x + p.a / 2), -cap / 2, 0]} material={[face, paint(sides[p.i % sides.length], 0.7)]} castShadow />
        </group>
      ))}
    </group>
  )
}

/** Centred single-colour sign text. */
export function SignText({ text, cap, depth = 0.05, color = P.cloudWhite, glow = true, position, rotation }) {
  const mat = glow ? opal(color, color === P.cloudWhite ? '#fff6e0' : color, 0.05, 1.3) : paint(color, 0.6)
  return <mesh geometry={textGeometry(text, cap, depth)} material={mat} position={position} rotation={rotation} castShadow />
}

/* ---------------------------------------------------------------- planets & stars */

export function Planet({ dia, bands = [P.sunshineYellow, P.coralOrange, '#ffe9a6'], ringColor = P.neonTeal, ringTilt = [0.35, 0, 0.42], ring = 1.62, seed = 1, position, ringGlow = false }) {
  const tex = planetTexture(bands, seed)
  const r = dia / 2
  return (
    <group position={position}>
      <mesh material={frp('#ffffff', tex)} castShadow receiveShadow>
        <sphereGeometry args={[r, 64, 40]} />
      </mesh>
      {ring > 0 && (
        <group rotation={ringTilt}>
          <mesh geometry={ringSectorGeometry(r * ring, r * (ring - 0.34), 0, Math.PI * 2, 0.05, 0.012)} rotation={[Math.PI / 2, 0, 0]} material={ringGlow ? neon(ringColor, 0.5, 2.2) : paint(ringColor, 0.8)} castShadow />
        </group>
      )}
    </group>
  )
}

export function Star({ r = 0.4, depth = 0.1, color = P.sunshineYellow, position, rotation, glow = false }) {
  return <mesh geometry={starGeometry(r, depth)} material={glow ? neon(color, 0.25, 1.6) : paint(color, 0.8)} position={position} rotation={rotation} castShadow />
}

/* ---------------------------------------------------------------- lighting fixtures */

/** Ground-mounted RGBW wash flood on a weighted stand, with its real light at night. */
export function Floodlight({ position, target, color = '#ffffff', intensity = 120, angle = 0.42 }) {
  const light = useRef()
  const head = useRef()
  const tgt = useMemo(() => new THREE.Object3D(), [])
  const dir = useMemo(() => new THREE.Vector3(...target).sub(new THREE.Vector3(...position)), [position, target])
  const yaw = Math.atan2(dir.x, dir.z)
  const pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z))
  useFrame(() => {
    if (light.current) light.current.intensity = intensity * anim.night
  })
  return (
    <group position={position}>
      <primitive object={tgt} position={[dir.x, dir.y, dir.z]} />
      <K kind="lighting">
        <mesh position={[0, 0.03, 0]} material={metal('#2b3142', 0.6)}>
          <boxGeometry args={[0.46, 0.06, 0.34]} />
        </mesh>
        <group rotation={[0, yaw, 0]}>
          <mesh position={[0, 0.2, 0]} material={metal('#2b3142', 0.6)}>
            <boxGeometry args={[0.36, 0.3, 0.04]} />
          </mesh>
          <group ref={head} position={[0, 0.3, 0]} rotation={[-pitch, 0, 0]}>
            <mesh material={metal('#1e2433', 0.5)} castShadow>
              <boxGeometry args={[0.3, 0.22, 0.16]} />
            </mesh>
            <mesh position={[0, 0, 0.082]} material={lens(color)}>
              <planeGeometry args={[0.24, 0.16]} />
            </mesh>
          </group>
        </group>
      </K>
      <spotLight ref={light} position={[0, 0.32, 0]} target={tgt} color={color} intensity={0} angle={angle} penumbra={0.75} distance={36} decay={1.4} />
    </group>
  )
}

/* ---------------------------------------------------------------- queue & entry */

/** Straight run of hired barrier panels with printed skins, from a to b (x, z). */
export function BarrierRun({ a, b, accent = P.magenta }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const n = Math.max(1, Math.round(len / 2))
  const seg = len / n
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0])
  const skin = barrierTexture(accent)
  return (
    <group position={[a[0], 0, a[1]]} rotation={[0, -ang, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[seg * (i + 0.5), 0, 0]}>
          <K kind="graphics">
            <mesh position={[0, 0.58, 0]} castShadow>
              <boxGeometry args={[seg - 0.08, 0.86, 0.02]} />
              <meshStandardMaterial map={skin} roughness={0.75} />
            </mesh>
          </K>
          <K kind="structure">
            {[-1, 1].map((s) => (
              <group key={s} position={[(s * (seg - 0.04)) / 2, 0, 0]}>
                <mesh position={[0, 0.53, 0]} material={metal('#dfe3ea', 0.3)} castShadow>
                  <cylinderGeometry args={[0.022, 0.022, 1.06, 10]} />
                </mesh>
                <mesh position={[0, 1.07, 0]} material={paint(P.sunshineYellow, 0.8)}>
                  <sphereGeometry args={[0.04, 16, 12]} />
                </mesh>
                <mesh position={[0, 0.012, 0]} rotation={[0, Math.PI / 2, 0]} material={metal('#9ba3b1', 0.4)}>
                  <boxGeometry args={[0.6, 0.024, 0.05]} />
                </mesh>
              </group>
            ))}
          </K>
        </group>
      ))}
    </group>
  )
}

export function Scanner({ position }) {
  const t = scannerTexture()
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} material={paint(P.deepNavy, 0.6)} castShadow>
        <boxGeometry args={[0.3, 1.0, 0.22]} />
      </mesh>
      <mesh position={[0, 1.05, 0.03]} rotation={[-0.5, 0, 0]} material={paint(P.cloudWhite, 0.6)} castShadow>
        <boxGeometry args={[0.44, 0.06, 0.34]} />
      </mesh>
      <mesh position={[0, 1.085, 0.045]} rotation={[-0.5 - Math.PI / 2, 0, 0]} material={screen(t, '#ffffff', 0.35, 1.1)}>
        <planeGeometry args={[0.36, 0.28]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} material={metal('#3d4658', 0.5)}>
        <boxGeometry args={[0.45, 0.04, 0.35]} />
      </mesh>
    </group>
  )
}

/** Rounded slab helper (plinths, backers, panels). */
export function Slab({ w, h, depth, r = 0.08, material, position, rotation, castShadow = true }) {
  return <mesh geometry={slabGeometry(w, h, depth, r)} material={material} position={position} rotation={rotation} castShadow={castShadow} receiveShadow />
}
