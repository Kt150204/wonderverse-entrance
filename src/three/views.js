/**
 * CAMERA PRESETS — computed from the live dimensions, so every view keeps framing the
 * gateway when the sliders change. Each preset: { pos, target, fov }.
 */
import { layoutFor, PLINTH_TOP } from '../lib/portalMath'
import { siteLayout } from '../lib/siteLayout'
import { logoC, fairLineC } from '../lib/typeMetrics'
import { FONT_JSON } from './kit/geometry'

export const VIEW_LIST = [
  { id: 'front', label: 'Front elevation', key: '1' },
  { id: 'hero', label: 'Three-quarter', key: '2' },
  { id: 'approach', label: 'Visitor approach', key: '3' },
  { id: 'side', label: 'Side elevation', key: '4' },
  { id: 'rear', label: 'Rear · from the hall doors', key: '5' },
  { id: 'top', label: 'Top', key: '6' },
  { id: 'night', label: 'Night', key: '7' },
]

export const DETAIL_LIST = [
  { id: 'detail-logo', label: 'Logo & lettering' },
  { id: 'detail-edge', label: 'Frame edge & LED' },
  { id: 'detail-mascot', label: 'Mascot finish' },
  { id: 'detail-base', label: 'Base & ballast' },
]

export const VIEW_LABEL = Object.fromEntries([...VIEW_LIST, ...DETAIL_LIST, { id: 'intro', label: 'Overview' }].map((v) => [v.id, v.label]))

/** Views that carry dimension annotations. */
export const DIM_VIEWS = ['front', 'side', 'top', 'hero']

/** Extent of the whole composition: feature tower → exit across, approach → hall line in depth. */
function extents(variant, d) {
  const s = siteLayout(variant, d)
  const xMin = s.feature[0] - (variant === 'C' ? 1.8 : 2.2) // C: COSMO relief standee is the leftmost feature
  const xMax = s.xMax
  const zMin = s.hallZ
  const zMax = s.frontZ + 1
  return { s, xMin, xMax, cx: (xMin + xMax) / 2, w: xMax - xMin, h: s.top, zMin, zMax, zc: (zMin + zMax) / 2 }
}

const fit = (w, h, fov, aspect, pad = 1.12) => {
  const v = (fov * Math.PI) / 360
  const hz = Math.atan(Math.tan(v) * aspect)
  return Math.max((w / 2) * pad / Math.tan(hz), (h / 2) * pad / Math.tan(v))
}

const along = (target, dir, dist) => {
  const n = Math.hypot(...dir)
  return [target[0] + (dir[0] / n) * dist, target[1] + (dir[1] / n) * dist, target[2] + (dir[2] / n) * dist]
}

export function viewFor(id, variant, d, aspect = 1.6) {
  const e = extents(variant, d)
  const { s, cx, w, h } = e
  const lay = layoutFor(variant, d)
  const det = detailFor(id, variant, d, lay)
  if (det) return det
  const legacy = false // every option now runs from the approach to the hall entrance line
  switch (id) {
    case 'front': {
      const fov = 16
      const H = legacy ? h : h + 1.6 // room for the dimension strings above the 14 ft line
      const dist = fit(w, H, fov, aspect, 1.1)
      const y = legacy ? h * 0.48 : H * 0.45
      return { pos: [cx, y, s.frontZ + dist], target: [cx, y, s.frontZ], fov }
    }
    case 'side': {
      const fov = 18
      if (legacy) {
        const dist = fit(16, h, fov, aspect, 1.15) + s.exitX
        return { pos: [dist, h * 0.46, 2.5], target: [0, h * 0.46, 2.5], fov }
      }
      // gateway front face → hall entrance line, with room for the dimension strings
      const z0 = s.hallZ - 2.2
      const z1 = s.frontZ + 3.2
      const zc = (z0 + z1) / 2
      const H = h + 2.2
      const dist = fit(z1 - z0, H, fov, aspect, 1.06) + s.halfWidth
      return { pos: [dist, H * 0.42, zc], target: [0, H * 0.42, zc], fov }
    }
    case 'rear': {
      if (legacy) return { pos: [-3.5, 3.0, -17], target: [cx * 0.3, h * 0.45, 0], fov: 40 }
      // from just inside the hall doors, looking back out along the extension (façade cut away)
      return { pos: [-2.4, 2.3, s.hallZ - 6.5], target: [0.6, 1.9, s.hallZ + 6], fov: 52 }
    }
    case 'top': {
      const fov = 30
      if (legacy) {
        const dist = fit(w, 26, fov, aspect, 1.08)
        return { pos: [cx, dist, 4.01], target: [cx, 0, 4], fov }
      }
      const z0 = s.hallZ - 2
      const z1 = s.frontZ + 8
      const zc = (z0 + z1) / 2
      const dist = fit(w + 2, z1 - z0, fov, aspect, 1.06)
      return { pos: [cx, dist, zc + 0.01], target: [cx, 0, zc], fov }
    }
    case 'approach':
      return { pos: [1.6, 1.6, s.laneFront + 15], target: [0, legacy ? h * 0.42 : h * 0.6, s.frontZ - 4], fov: 55 }
    case 'night': {
      const fov = 30
      const dist = fit(w * 0.8, h, fov, aspect, 1.05)
      const t = [cx * 0.4, h * (legacy ? 0.42 : 0.45), legacy ? 0 : e.zc * 0.25]
      return { pos: along(t, [0.42, legacy ? 0.13 : 0.16, 1], dist), target: t, fov }
    }
    case 'intro': {
      const fov = 32
      const dist = fit(w, h, fov, aspect, 1.25)
      return { pos: [cx - dist * 0.55, h * 0.5 + dist * 0.18, dist * 0.82], target: [cx, h * 0.38, legacy ? 0 : e.zc * 0.3], fov }
    }
    case 'hero':
    default: {
      const fov = 32
      const dist = fit(w * 0.95, h, fov, aspect, 1.3)
      const t = [cx * 0.3, h * 0.4, legacy ? 0 : e.zc * 0.35]
      return { pos: along(t, [0.6, legacy ? 0.24 : 0.3, 1], dist), target: t, fov }
    }
  }
}

/** Close-up detail views, with annotation callouts anchored in 3D. */
export function detailFor(id, variant, d, lay = layoutFor(variant, d)) {
  if (!id.startsWith('detail-')) return null
  const k = id.slice(7)
  const at = (target, off, fov, notes) => ({ pos: [target[0] + off[0], target[1] + off[1], target[2] + off[2]], target, fov, notes })
  if (variant === 'A') {
    const f = lay.front
    const fz = lay.frontZ
    const c = lay.crest
    const cz = fz + 0.27 // crest front face
    const legX = -(f.innerHalf + (f.outerHalf - f.innerHalf) / 2)
    if (k === 'logo') {
      const y = (c.bottom + c.top) / 2
      return at([0, y, fz], [1.5, -1.0, 6.4], 36, [
        { p: [-1.6, c.baseline + c.logoLetter * 0.5, cz + 0.16], t: 'Opal acrylic faces, LED-lit from inside' },
        { p: [-0.75, c.baseline + c.logoLetter * 0.95, cz + 0.2], t: 'Ringed-planet “O”: FRP with a glowing ring' },
        c.fairOnCrest
          ? { p: [1.0, c.fairBase + 0.04, cz + 0.03], t: 'Event line: acrylic letters on the crest' }
          : { p: [-legX, 0.25, f.z + (f.thickness + 0.5) / 2], t: 'Event line: on the front plinths (crest too short at this clear height)' },
        { p: [-1.9, c.top + 0.1, cz - 0.13], t: '“THE” and the star stand on the crest, under 14 ft' },
      ])
    }
    if (k === 'edge')
      return at([-f.innerHalf, 2.0, fz], [3.0, 0.3, 4.0], 42, [
        { p: [-f.outerHalf + 0.09, 2.6, fz + 0.04], t: 'Front layer: LED neon on the outer edge' },
        { p: [-f.innerHalf - 0.45, 1.5, fz], t: '18 mm CNC MDF skins, PU paint' },
        { p: [-lay.inner.innerHalf, 2.3, lay.inner.z + 0.2], t: 'Squircle layers telescope in; neon on each inner edge' },
      ])
    if (k === 'mascot')
      return at([-lay.mascotX, 1.3, f.z + 0.45], [2.2, 0.5, 4.6], 36, [
        { p: [-lay.mascotX, 2.0, f.z + 0.75], t: 'PIXEL: EPS core, FRP coat, PU paint' },
        { p: [-lay.mascotX + 0.4, 1.5, f.z + 0.95], t: 'Screen face: printed acrylic, LED backlit' },
        { p: [-lay.mascotX, 0.3, f.z + 1.1], t: 'Bolted to a painted plinth (no free-standing)' },
      ])
    const rz = lay.vault.ribZs[0] ?? lay.end.z
    return at([legX, 0.6, f.z], [2.8, 1.3, 3.6], 42, [
      { p: [legX, 1.3, f.z], t: 'Aluminium truss leg inside the cladding' },
      { p: [legX, 0.35, f.z + 0.4], t: 'Plinth hides MS base plate + concrete ballast' },
      { p: [-lay.vault.baseX, 0.1, rz + 0.3], t: 'Each vault rib: own ballasted base plates, no floor fixings' },
    ])
  }
  if (variant === 'B') {
    const br = lay.bridge
    const zf = br.z + br.depth / 2
    if (k === 'logo') {
      const y = (br.bottom + br.top) / 2 + 0.3
      return at([0, y, zf], [1.5, -1.1, 7.0], 36, [
        { p: [-1.1, br.top - 0.2, zf + 0.08], t: 'WONDERVERSE on the logo bridge: opal acrylic, coloured returns' },
        { p: [0.8, br.bottom + 0.12, zf + 0.02], t: 'Event line under the name, on the bridge' },
        { p: [-lay.orbit.R * 0.55, lay.orbit.crownY - 0.4, lay.orbit.reach * 0.7], t: 'Orbit arcs rise above the bridge: the name stays clear' },
      ])
    }
    if (k === 'edge')
      return at([-lay.Ri, lay.cy + 0.6, 0.3], [3.2, -0.3, 4.4], 40, [
        { p: [-lay.Ri - 0.08, lay.cy + 0.9, 0.27], t: 'Teal LED neon on the inner edge' },
        { p: [-lay.Ro + 0.08, lay.cy + 0.3, 0.27], t: 'Magenta LED neon on the outer edge' },
        { p: [-lay.orbit.R, lay.cy, 0], t: 'Orbit arcs pinned to steel brackets at the ring’s sides' },
      ])
    if (k === 'mascot')
      return at([-lay.mascotX, 1.3, 0.4], [2.2, 0.5, 4.6], 36, [
        { p: [-lay.mascotX, 2.1, 0.7], t: 'PIXEL: EPS core, FRP coat, PU paint' },
        { p: [-lay.mascotX, 0.3, 1.2], t: 'Round plinth with LED ring' },
      ])
    const px = lay.pads.x
    const hz = lay.tunnel.hoopZs[0] ?? lay.hallRing.z
    return at([-px, 0.6, 0.4], [2.8, 1.3, 4.0], 40, [
      { p: [-px + 0.3, 0.3, lay.pads.z + lay.pads.d / 2 + 0.02], t: 'Chevrons and LED edge on the launch-pad front' },
      { p: [-px, 0.5, lay.pads.z], t: 'Launch-pad plinth: ballast + base frame inside' },
      { p: [-lay.tunnel.footX, 0.1, hz + 0.25], t: 'Every tunnel hoop on its own ballasted foot plates' },
    ])
  }
  const fz = lay.fz
  const reliefZ = lay.reliefZ
  const t = lay.tunnel
  if (k === 'logo') {
    const logo = logoC(FONT_JSON, lay)
    const fair = fairLineC(FONT_JSON, lay)
    return at([0, logo.y, fz], [2.2, -1.2, 9.6], 36, [
      { p: [-logo.boxW / 2 + 0.4, logo.y, fz + 0.45], t: 'Logo light-box: acrylic letters on a navy box' },
      { p: [fair.width / 2 - 0.3, fair.y + fair.letter / 2, fz + 0.07], t: 'Event line: acrylic letters on the fascia' },
      { p: [lay.portalHalf - 0.8, lay.fasciaBottom + lay.fasciaH * 0.5, fz], t: 'Printed sunboard fascia, CNC wave edge' },
    ])
  }
  if (k === 'edge')
    return at([-t.xo, 1.6, t.portholes[0] ?? t.z0 - 1.5], [-2.6, 0.4, 2.2], 44, [
      { p: [-t.xo - 0.02, t.portholeY, t.portholes[0] ?? t.z0 - 1.5], t: 'Frosted acrylic porthole, LED back-lit' },
      { p: [-t.xo - t.rib.out, 1.0, t.frameZs[1]], t: 'Portal frame cover over a hired truss frame' },
      { p: [-t.xo, 2.2, (t.frameZs[1] + (t.frameZs[2] ?? t.frameZs[1] - t.frameSpacing)) / 2], t: 'FR printed stretch-fabric wall skin' },
    ])
  if (k === 'mascot')
    return at([-lay.mascotX, 1.2, reliefZ], [2.2, 0.5, 4.4], 36, [
      { p: [-lay.mascotX, 2.0, reliefZ + 0.1], t: '2.5D relief: 3 layers of 12 mm PVC foam board' },
      { p: [-lay.mascotX, 0.05, reliefZ + 0.2], t: 'Weighted base + easel back' },
    ])
  return at([-lay.towerX, 0.6, 0], [2.6, 1.2, 3.8], 40, [
    { p: [-lay.towerX, 0.08, 0.6], t: 'Hire base plate + ballast blocks' },
    { p: [-lay.towerX, 1.2, d.towerWidth / 2], t: 'Zip-on fabric sleeve, reusable' },
    { p: [-t.xi - 0.1, 0.3, t.frameZs[1]], t: 'Tunnel frames ballasted inside the wall build-up' },
  ])
}

export { PLINTH_TOP }
