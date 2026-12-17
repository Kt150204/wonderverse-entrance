/**
 * MASCOTS — four original characters, modelled as hard-coated EPS sculptures.
 * Origin at the feet, facing +z. Heights are real-world metres.
 *   COSMO   space explorer       ≈ 2.25 m
 *   PIXEL   creative inventor    ≈ 1.70 m
 *   BOLT    adventure character  ≈ 1.80 m
 *   BUBBLES storyteller          ≈ 1.45 m (+ cloud seat)
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { frp, glass, neon, metal, acrylic, screen, matt, paint } from '../../lib/materials'
import { pixelFaceTexture, bookTexture } from '../../lib/textures'
import { latheGeometry, starGeometry, boltGeometry, slabGeometry, tubeThrough } from '../kit/geometry'
import { PALETTE as P } from '../../config/palette'

const NAVY = P.deepNavy
const v3 = (a) => new THREE.Vector3(...a)

/** Capsule limb between two points. */
export function Limb({ a, b, r, mat }) {
  const { pos, quat, len } = useMemo(() => {
    const va = v3(a)
    const vb = v3(b)
    const d = vb.clone().sub(va)
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat} material={mat} castShadow>
      <capsuleGeometry args={[r, Math.max(0.001, len), 8, 18]} />
    </mesh>
  )
}

function Ball({ p, r, mat, s = [1, 1, 1], seg = 32 }) {
  return (
    <mesh position={p} scale={s} material={mat} castShadow>
      <sphereGeometry args={[r, seg, Math.round(seg * 0.7)]} />
    </mesh>
  )
}

/** Cartoon eye: sclera, pupil, highlight. `yaw` turns it to follow a curved face. */
function Eye({ p, r = 0.07, yaw = 0, squash = 0.55, pupil = NAVY, lash = false }) {
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Ball p={[0, 0, 0]} r={r} s={[1, 1.18, squash]} mat={frp('#ffffff')} seg={24} />
      <Ball p={[0, -r * 0.08, r * squash * 0.62]} r={r * 0.6} s={[1, 1.15, 0.6]} mat={glass(pupil)} seg={20} />
      <Ball p={[-r * 0.22, r * 0.2, r * squash * 0.98]} r={r * 0.17} mat={neon('#ffffff', 0.6, 1.4)} seg={12} />
      {lash && <Limb a={[r * 0.55, r * 0.95, r * 0.2]} b={[r * 1.1, r * 1.3, r * 0.1]} r={r * 0.09} mat={frp(NAVY)} />}
    </group>
  )
}

/** Smile arc (bottom-centred torus segment). */
function Smile({ p, radius = 0.08, tube = 0.016, arc = Math.PI * 0.8, mat, yaw = 0, tilt = 0 }) {
  return (
    <mesh position={p} rotation={[tilt, yaw, -Math.PI / 2 - arc / 2]} material={mat}>
      <torusGeometry args={[radius, tube, 10, 28, arc]} />
    </mesh>
  )
}

/* ================================================================== COSMO */
export function Cosmo(props) {
  const suit = frp(P.cloudWhite)
  const blue = frp(P.electricBlue)
  const body = latheGeometry('cosmo-body', [
    [0.0, 0.48],
    [0.3, 0.5],
    [0.41, 0.66],
    [0.42, 0.88],
    [0.36, 1.1],
    [0.24, 1.24],
    [0.0, 1.27],
  ])
  const boot = latheGeometry('cosmo-boot', [
    [0.0, 0.0],
    [0.15, 0.0],
    [0.17, 0.08],
    [0.15, 0.2],
    [0.0, 0.22],
  ])
  return (
    <group {...props}>
      {/* boots & legs */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={boot} position={[s * 0.18, 0, 0.04]} scale={[1, 1, 1.35]} material={blue} castShadow />
          <Limb a={[s * 0.18, 0.2, 0]} b={[s * 0.19, 0.52, 0]} r={0.135} mat={suit} />
          <mesh position={[s * 0.18, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={frp(P.magenta)}>
            <torusGeometry args={[0.14, 0.025, 10, 28]} />
          </mesh>
        </group>
      ))}
      {/* suit */}
      <mesh geometry={body} material={suit} castShadow />
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} material={blue}>
        <torusGeometry args={[0.415, 0.04, 12, 48]} />
      </mesh>
      <mesh geometry={slabGeometry(0.34, 0.24, 0.07, 0.06, 0.015)} position={[0, 0.9, 0.38]} rotation={[-0.18, 0, 0]} material={frp(P.electricBlue)} castShadow />
      {[P.magenta, P.sunshineYellow, P.neonTeal].map((c, i) => (
        <Ball key={c} p={[-0.09 + i * 0.09, 0.88, 0.425]} r={0.032} mat={neon(c, 0.5, 1.8)} seg={14} />
      ))}
      <mesh geometry={starGeometry(0.075, 0.03)} position={[0.22, 1.08, 0.3]} rotation={[-0.4, 0.5, 0]} material={frp(P.sunshineYellow)} />
      {/* backpack */}
      <mesh geometry={slabGeometry(0.62, 0.66, 0.26, 0.12, 0.04)} position={[0, 0.92, -0.42]} material={frp(P.electricBlue)} castShadow />
      {[-1, 1].map((s) => (
        <Limb key={s} a={[s * 0.17, 0.66, -0.58]} b={[s * 0.17, 1.12, -0.58]} r={0.075} mat={frp(P.magenta)} />
      ))}
      {/* arms — left relaxed, right waving */}
      <Limb a={[-0.38, 1.08, 0]} b={[-0.55, 0.74, 0.1]} r={0.1} mat={suit} />
      <Ball p={[-0.58, 0.66, 0.12]} r={0.12} mat={blue} />
      <Limb a={[0.38, 1.08, 0]} b={[0.68, 1.3, 0.06]} r={0.1} mat={suit} />
      <Limb a={[0.68, 1.3, 0.06]} b={[0.76, 1.66, 0.1]} r={0.095} mat={suit} />
      <Ball p={[0.77, 1.77, 0.11]} r={0.125} s={[1, 1.15, 0.8]} mat={blue} />
      <Limb a={[0.68, 1.78, 0.12]} b={[0.64, 1.86, 0.12]} r={0.035} mat={blue} />
      {/* neck ring & helmet */}
      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={blue}>
        <torusGeometry args={[0.27, 0.055, 14, 40]} />
      </mesh>
      <Ball p={[0, 1.7, 0]} r={0.5} mat={suit} seg={64} />
      <mesh position={[0, 1.7, 0]} material={glass('#0b1438')}>
        <sphereGeometry args={[0.508, 64, 40, Math.PI / 2 - 0.98, 1.96, Math.PI / 2 - 0.66, 1.22]} />
      </mesh>
      {/* visor face (emissive "screen" eyes) */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.15, 1.78, 0.47]} rotation={[0, s * 0.3, 0]} scale={[1, 1.35, 0.4]} material={neon(P.neonTeal, 0.9, 2.6)}>
          <sphereGeometry args={[0.06, 20, 14]} />
        </mesh>
      ))}
      <Smile p={[0, 1.63, 0.485]} radius={0.075} tube={0.017} mat={neon(P.neonTeal, 0.9, 2.6)} tilt={-0.25} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.5, 1.72, 0]} rotation={[0, 0, Math.PI / 2]} material={blue} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 0.12, 28]} />
        </mesh>
      ))}
      {/* antenna */}
      <Limb a={[0.12, 2.12, -0.05]} b={[0.16, 2.42, -0.05]} r={0.018} mat={metal('#c9d0db', 0.3)} />
      <mesh geometry={starGeometry(0.12, 0.05)} position={[0.165, 2.52, -0.05]} material={neon(P.sunshineYellow, 0.6, 2.2)} castShadow />
    </group>
  )
}

/* ================================================================== PIXEL */
export function Pixel(props) {
  const purple = frp(P.cosmicPurple)
  const teal = frp(P.neonTeal)
  const face = pixelFaceTexture()
  return (
    <group {...props}>
      {/* shoes & legs */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <RoundedBox args={[0.2, 0.13, 0.3]} radius={0.06} smoothness={4} position={[s * 0.15, 0.065, 0.04]} material={frp(P.coralOrange)} castShadow />
          <Limb a={[s * 0.15, 0.12, 0]} b={[s * 0.15, 0.38, 0]} r={0.08} mat={purple} />
        </group>
      ))}
      {/* body + apron */}
      <RoundedBox args={[0.62, 0.58, 0.44]} radius={0.16} smoothness={5} position={[0, 0.66, 0]} material={teal} castShadow />
      <mesh geometry={slabGeometry(0.44, 0.4, 0.04, 0.08, 0.012)} position={[0, 0.62, 0.225]} material={frp(P.magenta)} castShadow />
      <mesh geometry={slabGeometry(0.2, 0.1, 0.03, 0.03, 0.008)} position={[0.08, 0.56, 0.25]} material={frp('#d23a8c')} />
      <Limb a={[0.03, 0.6, 0.26]} b={[0.05, 0.74, 0.26]} r={0.016} mat={frp(P.sunshineYellow)} />
      {/* head */}
      <RoundedBox args={[0.84, 0.7, 0.64]} radius={0.17} smoothness={6} position={[0, 1.3, 0]} material={purple} castShadow />
      <mesh geometry={slabGeometry(0.66, 0.5, 0.03, 0.1, 0.01)} position={[0, 1.28, 0.31]} material={glass('#0a1236')} />
      <mesh position={[0, 1.28, 0.328]} material={screen(face, '#ffffff', 0.7, 1.6)}>
        <planeGeometry args={[0.6, 0.44]} />
      </mesh>
      {/* goggles pushed up on the head */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.17, 1.66, 0.18]} rotation={[-0.9, 0, 0]}>
          <mesh material={frp(P.sunshineYellow)} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.08, 28]} />
          </mesh>
          <mesh position={[0, 0.045, 0]} material={glass(P.neonTeal, 0.85)}>
            <cylinderGeometry args={[0.085, 0.085, 0.02, 28]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.6, 0]} material={frp(NAVY)}>
        <boxGeometry args={[0.86, 0.06, 0.66]} />
      </mesh>
      {/* idea bulb */}
      <mesh position={[0, 1.69, 0]} material={metal('#c3c9d3', 0.3)}>
        <cylinderGeometry args={[0.06, 0.07, 0.1, 20]} />
      </mesh>
      <Ball p={[0, 1.86, 0]} r={0.14} mat={acrylic('#fff7d0')} seg={32} />
      <mesh position={[0, 1.85, 0]} material={neon(P.sunshineYellow, 1.2, 3.2)}>
        <torusGeometry args={[0.045, 0.012, 8, 20]} />
      </mesh>
      {/* side bolts */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.44, 1.3, 0]} rotation={[0, 0, Math.PI / 2]} material={frp(P.sunshineYellow)}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 20]} />
        </mesh>
      ))}
      {/* arms: left raised ("idea!"), right holding a giant pencil */}
      <Limb a={[-0.33, 0.8, 0]} b={[-0.52, 1.05, 0.12]} r={0.07} mat={purple} />
      <Ball p={[-0.55, 1.12, 0.14]} r={0.09} mat={teal} />
      <Limb a={[0.33, 0.8, 0]} b={[0.46, 0.6, 0.2]} r={0.07} mat={purple} />
      <Ball p={[0.47, 0.56, 0.24]} r={0.09} mat={teal} />
      <group position={[0.48, 0.58, 0.26]} rotation={[0.25, 0, -0.35]}>
        <mesh position={[0, 0.3, 0]} material={frp(P.sunshineYellow)} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.8, 6]} />
        </mesh>
        <mesh position={[0, -0.18, 0]} rotation={[Math.PI, 0, 0]} material={frp('#f3c99b')}>
          <coneGeometry args={[0.055, 0.16, 6]} />
        </mesh>
        <mesh position={[0, -0.245, 0]} rotation={[Math.PI, 0, 0]} material={frp(NAVY)}>
          <coneGeometry args={[0.018, 0.05, 6]} />
        </mesh>
        <mesh position={[0, 0.72, 0]} material={frp(P.magenta)}>
          <cylinderGeometry args={[0.056, 0.056, 0.08, 12]} />
        </mesh>
      </group>
    </group>
  )
}

/* ================================================================== BOLT */
export function Bolt({ point = 1, ...props }) {
  const orange = frp(P.coralOrange)
  const body = latheGeometry('bolt-body', [
    [0.0, 0.34],
    [0.32, 0.4],
    [0.47, 0.68],
    [0.47, 1.06],
    [0.4, 1.34],
    [0.22, 1.52],
    [0.0, 1.56],
  ])
  return (
    <group {...props}>
      {/* running legs + sneakers */}
      <Limb a={[-0.16, 0.42, 0]} b={[-0.2, 0.16, 0.16]} r={0.085} mat={orange} />
      <Limb a={[0.16, 0.42, 0]} b={[0.2, 0.16, -0.14]} r={0.085} mat={orange} />
      {[
        [-0.21, 0.08, 0.22, 0.25],
        [0.21, 0.08, -0.08, -0.2],
      ].map(([x, y, z, rx], i) => (
        <group key={i} position={[x, y, z]} rotation={[rx, 0, 0]}>
          <RoundedBox args={[0.2, 0.14, 0.32]} radius={0.06} smoothness={4} material={frp(P.cloudWhite)} castShadow />
          <mesh position={[0, -0.065, 0]} material={frp(P.neonTeal)}>
            <boxGeometry args={[0.21, 0.03, 0.33]} />
          </mesh>
        </group>
      ))}
      <mesh geometry={body} material={orange} castShadow />
      {/* face */}
      {[-1, 1].map((s) => (
        <Eye key={s} p={[s * 0.15, 1.2, 0.39]} r={0.085} yaw={s * 0.32} />
      ))}
      {[-1, 1].map((s) => (
        <Limb key={s} a={[s * 0.08, 1.34, 0.4]} b={[s * 0.22, 1.37, 0.36]} r={0.018} mat={frp(NAVY)} />
      ))}
      <Smile p={[0, 1.04, 0.44]} radius={0.1} tube={0.022} arc={Math.PI * 0.85} mat={frp(NAVY)} tilt={-0.3} />
      {/* goggles band */}
      <mesh position={[0, 1.43, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]} material={frp(NAVY)}>
        <torusGeometry args={[0.33, 0.035, 12, 48]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.13, 1.45, 0.29]} rotation={[-1.1, 0, 0]}>
          <mesh material={frp(NAVY)}>
            <cylinderGeometry args={[0.085, 0.085, 0.07, 28]} />
          </mesh>
          <mesh position={[0, 0.04, 0]} material={glass(P.neonTeal, 0.9)}>
            <cylinderGeometry args={[0.066, 0.066, 0.02, 28]} />
          </mesh>
        </group>
      ))}
      {/* lightning crest */}
      <mesh geometry={boltGeometry(0.62, 0.1)} position={[0, 1.78, -0.02]} rotation={[0, 0, -0.15]} material={neon(P.sunshineYellow, 0.35, 1.8)} castShadow />
      {/* scarf */}
      <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={frp(P.magenta)}>
        <torusGeometry args={[0.45, 0.06, 12, 48]} />
      </mesh>
      <mesh
        geometry={tubeThrough(
          'bolt-scarf',
          [
            [-0.32, 0.9, -0.3],
            [-0.6, 0.98, -0.55],
            [-0.92, 0.9, -0.66],
            [-1.18, 1.0, -0.62],
          ],
          0.06,
        )}
        material={frp(P.magenta)}
        castShadow
      />
      {/* arms: fist pump + pointing */}
      <Limb a={[-0.42, 0.98, 0]} b={[-0.62, 1.3, 0.04]} r={0.075} mat={orange} />
      <Limb a={[-0.62, 1.3, 0.04]} b={[-0.6, 1.62, 0.06]} r={0.07} mat={orange} />
      <Ball p={[-0.6, 1.7, 0.06]} r={0.11} mat={frp(P.cloudWhite)} />
      <Limb a={[0.42, 0.98, 0]} b={[0.42 + point * 0.48, 1.12, 0.12]} r={0.075} mat={orange} />
      <Ball p={[0.42 + point * 0.56, 1.14, 0.13]} r={0.1} mat={frp(P.cloudWhite)} />
      <Limb a={[0.42 + point * 0.6, 1.15, 0.13]} b={[0.42 + point * 0.74, 1.17, 0.13]} r={0.03} mat={frp(P.cloudWhite)} />
    </group>
  )
}

/* ================================================================== BUBBLES */
export function Bubbles(props) {
  const pink = frp('#ff8fcb')
  const body = latheGeometry('bubbles-body', [
    [0.0, 0.0],
    [0.46, 0.04],
    [0.56, 0.3],
    [0.52, 0.66],
    [0.4, 0.94],
    [0.22, 1.08],
    [0.0, 1.12],
  ])
  const book = bookTexture()
  const pages = useMemo(
    () =>
      [0, 0.5].map((off) => {
        const t = book.clone()
        t.repeat.set(0.5, 1)
        t.offset.set(off, 0)
        t.needsUpdate = true
        return t
      }),
    [book],
  )
  const cloud = [
    [0, 0, 0, 0.42],
    [0.42, -0.05, 0.08, 0.32],
    [-0.44, -0.05, 0.06, 0.34],
    [0.2, 0.02, 0.32, 0.3],
    [-0.22, 0, 0.3, 0.3],
    [0.12, 0.04, -0.3, 0.32],
    [-0.16, 0.03, -0.28, 0.3],
  ]
  return (
    <group {...props}>
      {/* cloud seat */}
      <group position={[0, 0.26, 0]}>
        {cloud.map(([x, y, z, r], i) => (
          <Ball key={i} p={[x, y, z]} r={r} s={[1, 0.62, 1]} mat={frp(P.cloudWhite)} seg={28} />
        ))}
      </group>
      <group position={[0, 0.4, 0]}>
        <mesh geometry={body} material={pink} castShadow />
        {/* bubble ears */}
        <Ball p={[-0.3, 1.04, 0]} r={0.13} mat={frp(P.neonTeal)} />
        <Ball p={[0.3, 1.04, 0]} r={0.13} mat={frp(P.cosmicPurple)} />
        {/* face */}
        {[-1, 1].map((s) => (
          <Eye key={s} p={[s * 0.16, 0.8, 0.41]} r={0.09} yaw={s * 0.36} lash pupil="#3b1f6b" />
        ))}
        {[-1, 1].map((s) => (
          <Ball key={s} p={[s * 0.3, 0.66, 0.4]} r={0.06} s={[1, 0.6, 0.3]} mat={frp('#ff5fae')} seg={14} />
        ))}
        <Smile p={[0, 0.66, 0.47]} radius={0.07} tube={0.016} mat={frp('#5a1d4a')} tilt={-0.35} />
        {/* open storybook */}
        <group position={[0, 0.42, 0.58]} rotation={[-0.55, 0, 0]}>
          {[-1, 1].map((s) => (
            <group key={s} rotation={[0, -s * 0.22, 0]}>
              <mesh position={[s * 0.2, 0, 0]} material={frp(P.cosmicPurple)} castShadow>
                <boxGeometry args={[0.42, 0.02, 0.32]} />
              </mesh>
              <mesh position={[s * 0.19, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.38, 0.29]} />
                <meshStandardMaterial map={pages[s < 0 ? 0 : 1]} roughness={0.8} />
              </mesh>
            </group>
          ))}
          {/* bubbles on clear rods */}
          {[
            [0.12, 0.28, -0.02, 0.07],
            [-0.08, 0.5, -0.06, 0.1],
            [0.06, 0.76, -0.1, 0.13],
          ].map(([x, y, z, r], i) => (
            <group key={i}>
              <mesh position={[x * 0.5, y / 2, z * 0.5]} material={acrylic('#ffffff')}>
                <cylinderGeometry args={[0.006, 0.006, y, 6]} />
              </mesh>
              <Ball p={[x, y, z]} r={r} mat={acrylic(i === 1 ? '#c9fff7' : '#ffe0f4')} seg={28} />
            </group>
          ))}
        </group>
        {/* arms holding the book */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Limb a={[s * 0.42, 0.5, 0.18]} b={[s * 0.34, 0.42, 0.52]} r={0.075} mat={pink} />
            <Ball p={[s * 0.33, 0.43, 0.56]} r={0.08} mat={pink} />
          </group>
        ))}
      </group>
    </group>
  )
}

/** Variant C: the same characters as 2.5D printed relief cut-outs on easel backs. */
export function Relief({ children, height = 1, ...props }) {
  return (
    <group {...props}>
      <group scale={[1, 1, 0.14]} position={[0, 0.06, 0]}>
        {children}
      </group>
      <mesh position={[0, 0.03, 0]} material={paint(P.deepNavy, 0.5)} castShadow>
        <boxGeometry args={[1.1, 0.06, 0.5]} />
      </mesh>
      <mesh position={[0, height * 0.42, -0.18]} rotation={[-0.2, 0, 0]} material={matt('#6c7386')}>
        <boxGeometry args={[0.08, height * 0.84, 0.03]} />
      </mesh>
    </group>
  )
}
