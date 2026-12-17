/**
 * SCALE FIGURES — neutral architectural-model people (adults and children, standing and walking),
 * instanced, seeded and deterministic. Revision 5: families queue in the three entry lanes (staff at
 * the QR pedestals), then walk through the gateway and the tunnel to the hall doors; others pose at
 * the photo spot and leave through the exit.
 */
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { K } from './kit/parts'
import { siteLayout } from '../lib/siteLayout'
import { useStore } from '../state/store'
import { rng } from '../lib/textures'
import { PALETTE as P } from '../config/palette'

const TONES = ['#eef0f5', '#e2e5ee', '#d5dae6', '#cbd3e6', '#ece2d6', '#e6d8e4', '#d3e5e8', '#e9e6df']
const STAFF = P.magenta

/** One figure, facing +z. Proportions from standard anthropometric references. */
function figureGeometry({ child = false, walk = false }) {
  const parts = []
  const s = child ? 0.62 : 1
  const add = (g) => parts.push(g.toNonIndexed ? g.toNonIndexed() : g)
  const limb = (r, len, top, swingX, rollZ = 0) => {
    const g = new THREE.CapsuleGeometry(r, len, 4, 10)
    g.translate(0, -(len / 2 + r), 0)
    g.rotateZ(rollZ)
    g.rotateX(swingX)
    g.translate(...top)
    add(g)
  }
  const hip = 0.88 * s
  for (const side of [-1, 1]) {
    limb(0.068 * s, 0.72 * s, [side * 0.09 * s, hip, 0], walk ? side * 0.34 : 0)
    limb(0.046 * s, 0.5 * s, [side * 0.235 * s, 1.43 * s, 0], walk ? -side * 0.32 : 0.02, side * 0.07)
  }
  const torso = new THREE.CapsuleGeometry(0.165 * s, 0.34 * s, 4, 12)
  torso.scale(1.15, 1, 0.7)
  torso.translate(0, 1.2 * s, 0)
  add(torso)
  const neck = new THREE.CylinderGeometry(0.045 * s, 0.05 * s, 0.1 * s, 10)
  neck.translate(0, 1.5 * s, 0)
  add(neck)
  const hr = child ? 0.145 * s * 1.25 : 0.112
  const head = new THREE.SphereGeometry(hr, 16, 12)
  head.scale(0.9, 1.05, 0.95)
  head.translate(0, 1.53 * s + hr * 0.95, 0)
  add(head)
  const g = mergeGeometries(parts)
  g.computeVertexNormals()
  return g
}

function Crowd({ items, child, walk }) {
  const ref = useRef()
  const geo = useMemo(() => figureGeometry({ child, walk }), [child, walk])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0 }), [])
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    items.forEach((it, i) => {
      o.position.set(it.x, 0, it.z)
      o.rotation.set(0, it.ry, 0)
      o.scale.setScalar(it.s)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, c.set(it.color))
    })
    m.count = items.length
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
  }, [items])
  if (!items.length) return null
  return <instancedMesh key={items.length} ref={ref} args={[geo, mat, items.length]} castShadow receiveShadow raycast={() => null} />
}

export default function People({ variant, d }) {
  const sideView = useStore((s) => s.view === 'side')
  const groups = useMemo(() => {
    const site = siteLayout(variant, d)
    const r = rng(2027 + variant.charCodeAt(0))
    const g = { as: [], aw: [], cs: [], cw: [] }
    const tone = () => TONES[Math.floor(r() * TONES.length)]
    const person = (x, z, ry, { child = r() < 0.42, walk = false, color } = {}) => {
      // the side elevation omits the wings; keep only the figures in the passage there
      if (sideView && Math.abs(x) > site.halfWidth) return
      g[(child ? 'c' : 'a') + (walk ? 'w' : 's')].push({ x, z, ry, s: child ? 0.88 + r() * 0.28 : 0.95 + r() * 0.1, color: color || tone() })
    }

    if (site.lanes) {
      // the checking area: families queueing in the three lanes, facing the gateway (towards −z)
      const lane = site.laneWidth / 3
      for (let l = 0; l < 3; l++) {
        const cx = -site.laneWidth / 2 + lane * (l + 0.5)
        for (let z = site.laneFront + 1.4; z < site.laneFront + 8.6; z += 0.95 + r() * 0.5) {
          if (r() < 0.25) continue
          person(cx + (r() - 0.5) * 0.3, z, Math.PI + (r() - 0.5) * 0.4)
        }
        // staff beside each QR pedestal, facing the queue
        person(-site.laneWidth / 2 + lane * l + 0.3 + 0.5, site.laneFront + 0.35, 0.2, { child: false, color: STAFF })
      }
    }
    // checked in: small family groups walking through the gateway and the tunnel to the hall
    const half = site.passWidth / 2 - 0.45
    for (let z = site.hallZ + 1.4; z < site.frontZ + 0.4; z += 1.5 + r() * 1.3) {
      if (r() < 0.2) continue
      const x = (r() * 2 - 1) * half
      const adult = r() > 0.35
      person(x, z, Math.PI + (r() - 0.5) * 0.3, { child: !adult, walk: true })
      if (adult && r() > 0.45) person(Math.max(-half, Math.min(half, x + (x > 0 ? -0.5 : 0.5))), z + 0.2, Math.PI + (r() - 0.5) * 0.3, { child: true, walk: true })
    }
    // the approach: visitors walking in
    for (let i = 0; i < 16; i++) {
      const x = (r() - 0.5) * 18
      const z = site.laneFront + 10 + r() * 14
      const adult = r() > 0.4
      person(x, z, Math.PI + (r() - 0.5) * 0.5, { child: !adult, walk: true })
      if (adult && r() > 0.4) person(x + 0.55, z + 0.15, Math.PI + (r() - 0.5) * 0.3, { child: true, walk: true })
    }
    // the photo moment: a child posing, a parent taking the picture
    const [px, pz] = site.photo
    person(px, pz, 0.25, { child: true })
    person(px + 0.5, pz - 0.2, 0.1, { child: true })
    person(px + 0.4, pz + 2.6, Math.PI + 0.15, { child: false })
    // leaving through the exit
    for (let i = 0; i < 6; i++) person(site.exitX + (r() - 0.5) * 1.6, -1.5 + i * 1.2 + r() * 0.6, (r() - 0.5) * 0.4, { walk: true })
    return g
  }, [variant, d, sideView])
  return (
    <K kind="people">
      <group>
        <Crowd items={groups.as} />
        <Crowd items={groups.aw} walk />
        <Crowd items={groups.cs} child />
        <Crowd items={groups.cw} child walk />
      </group>
    </K>
  )
}
