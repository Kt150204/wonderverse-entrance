/**
 * GEOMETRY KIT — custom, reusable geometry builders (all cached).
 * Architectural forms are extruded from the exact 2D profiles a CNC router would cut.
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import fontJson from '../../assets/fonts/fredoka-700.typeface.json'
import { archOutline, innerEdge, ovalBand, superArch } from '../../lib/portalMath'
import { CAP } from '../../lib/typeMetrics'

const cache = new Map()
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

export const FONT_JSON = fontJson
export const FONT = new FontLoader().parse(fontJson)

export function shapeFromPts(pts, holes = []) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))))
  return s
}

/** Extrude a shape symmetrically about z = 0, with a rounded bevel. */
export function extrude(shape, depth, bevel = 0.02, segs = 3, curveSegments = 10) {
  const b = Math.min(bevel, depth / 3)
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, depth - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: segs, curveSegments })
  g.translate(0, 0, -(depth - 2 * b) / 2)
  g.computeVertexNormals()
  return g
}

const k3 = (L) => [L.innerHalf, L.outerHalf, L.spring, L.innerRise, L.outerRise, L.thickness, L.innerN ?? 3, L.outerN ?? 3].map((v) => v.toFixed(3)).join(':')

/** One arch frame (inverted U) as a bevelled extrusion; groups: 0 = faces, 1 = returns. */
export const archGeometry = (L, bevel = 0.035) => memo(`arch:${k3(L)}:${bevel}`, () => extrude(shapeFromPts(archOutline(L, -0.05)), L.thickness, bevel, 3))

/** Oval ring band cut flat at its feet (Option B rings), extruded to `thickness` about z = 0. */
export const ovalBandGeometry = (R, bevel = 0.03) =>
  memo(`oval:${[R.Ai, R.Bi, R.Ao, R.Bo, R.cy, R.n, R.yCut, R.thickness, bevel].map((v) => v.toFixed(3)).join(':')}`, () => extrude(shapeFromPts(ovalBand(R)), R.thickness, bevel, 2))

/** Inner-edge neon line, mounted on the face just outside the opening. */
export const archNeonGeometry = (L, inset = 0.09, radius = 0.032) =>
  memo(`archneon:${k3(L)}:${inset}:${radius}`, () => {
    const raw = innerEdge(L, 0.25)
    // offset each point away from the opening onto the face band
    const pts = raw.map(([x, y], i) => {
      const [x0, y0] = raw[Math.max(0, i - 1)]
      const [x1, y1] = raw[Math.min(raw.length - 1, i + 1)]
      let nx = y1 - y0
      let ny = -(x1 - x0)
      const l = Math.hypot(nx, ny) || 1
      nx /= l
      ny /= l
      // normal must point outwards (away from the opening centre)
      if (nx * x + ny * (y - L.spring * 0.6) < 0) {
        nx = -nx
        ny = -ny
      }
      return new THREE.Vector3(x + nx * inset, y + ny * inset, 0)
    })
    const path = new THREE.CurvePath()
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]))
    return new THREE.TubeGeometry(path, pts.length * 3, radius, 6, false)
  })

/** Outer-edge neon line (front portal of A, where the crown band carries lettering near the inner edge). */
export const archOuterNeonGeometry = (L, inset = 0.09, radius = 0.032) =>
  memo(`archneon-out:${k3(L)}:${inset}:${radius}`, () => {
    const raw = [[-L.outerHalf, 0.25], ...superArch(L.outerHalf, L.spring, L.outerRise, L.outerN ?? 3), [L.outerHalf, 0.25]]
    const pts = raw.map(([x, y], i) => {
      const [x0, y0] = raw[Math.max(0, i - 1)]
      const [x1, y1] = raw[Math.min(raw.length - 1, i + 1)]
      let nx = y1 - y0
      let ny = -(x1 - x0)
      const l = Math.hypot(nx, ny) || 1
      nx /= l
      ny /= l
      // normal must point inwards (towards the opening centre)
      if (nx * x + ny * (y - L.spring * 0.6) > 0) {
        nx = -nx
        ny = -ny
      }
      return new THREE.Vector3(x + nx * inset, y + ny * inset, 0)
    })
    const path = new THREE.CurvePath()
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]))
    return new THREE.TubeGeometry(path, pts.length * 3, radius, 6, false)
  })

/**
 * A tunnel skin: an open profile [[x, y], ...] (left foot → over the top → right foot) swept straight
 * along z from z0 down to z1. Normals point outwards (front faces = the outside print; render the
 * inside with side: BackSide). UV: u = metres along the tunnel from z0, v = height / profile top.
 */
export const sweepGeometry = (key, pts, z0, z1) =>
  memo(`sweep:${key}:${z0.toFixed(3)}:${z1.toFixed(3)}`, () => {
    const yMax = Math.max(...pts.map(([, y]) => y))
    const pos = []
    const uv = []
    const idx = []
    pts.forEach(([x, y]) => {
      pos.push(x, y, z0, x, y, z1)
      uv.push(0, y / yMax, z0 - z1, y / yMax)
    })
    for (let i = 0; i < pts.length - 1; i++) {
      const a = 2 * i
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  })

/** Tube through arbitrary 3D points (smooth). */
export const tubeThrough = (key, pts, radius = 0.03, closed = false, tension = 0.5) =>
  memo(`tube:${key}`, () => {
    const curve = new THREE.CatmullRomCurve3(
      pts.map((p) => new THREE.Vector3(...p)),
      closed,
      'centripetal',
      tension,
    )
    return new THREE.TubeGeometry(curve, Math.max(24, pts.length * 12), radius, 8, closed)
  })

/** Flat annulus sector (ring band) extruded — used for orbit rings and the B ring. */
export const ringSectorGeometry = (ro, ri, a0, a1, depth, bevel = 0.03, segs = 96) =>
  memo(`sector:${[ro, ri, a0, a1, depth, bevel].map((v) => v.toFixed(3)).join(':')}`, () => {
    const s = new THREE.Shape()
    const full = Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6
    if (full) {
      s.absarc(0, 0, ro, 0, Math.PI * 2, false)
      const h = new THREE.Path()
      h.absarc(0, 0, ri, 0, Math.PI * 2, true)
      s.holes.push(h)
    } else {
      s.absarc(0, 0, ro, a0, a1, false)
      s.absarc(0, 0, ri, a1, a0, true)
      s.closePath()
    }
    return extrude(s, depth, bevel, 2, segs)
  })

export function starPts(ro, ri = ro * 0.46, n = 5, rot = Math.PI / 2) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + (i / (n * 2)) * Math.PI * 2
    const r = i % 2 ? ri : ro
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
}

/** Chunky rounded star (CNC acrylic / MDF). */
export const starGeometry = (ro = 0.5, depth = 0.12, n = 5) => memo(`star:${ro}:${depth}:${n}`, () => extrude(shapeFromPts(starPts(ro, ro * 0.5, n)), depth, Math.min(0.04, ro * 0.12), 3))

/** Lightning-bolt crest. */
export const boltGeometry = (h = 1, depth = 0.1) =>
  memo(`bolt:${h}:${depth}`, () => {
    const p = [
      [0.12, 0.5],
      [-0.26, -0.04],
      [-0.02, -0.04],
      [-0.14, -0.5],
      [0.28, 0.08],
      [0.04, 0.08],
    ].map(([x, y]) => [x * h, y * h])
    return extrude(shapeFromPts(p), depth, depth * 0.25, 2)
  })

export function roundedRectPts(w, h, r, seg = 6) {
  const pts = []
  const cs = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI],
    [w / 2 - r, -h / 2 + r, (3 * Math.PI) / 2],
  ]
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= seg; i++) pts.push([cx + Math.cos(a0 + (i / seg) * (Math.PI / 2)) * r, cy + Math.sin(a0 + (i / seg) * (Math.PI / 2)) * r])
  return pts
}

/** Rounded slab (plinths, backers, panels). */
export const slabGeometry = (w, h, depth, r = 0.08, bevel = 0.025) =>
  memo(`slab:${[w, h, depth, r, bevel].map((v) => v.toFixed(3)).join(':')}`, () => extrude(shapeFromPts(roundedRectPts(w, h, Math.min(r, w / 2 - 0.001, h / 2 - 0.001))), depth, bevel, 3))

/** Lathe from a smooth profile [[r, y], ...]. */
export const latheGeometry = (key, profile, segs = 48, samples = 40) =>
  memo(`lathe:${key}`, () => {
    const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)))
    const pts = curve.getPoints(samples).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y))
    const g = new THREE.LatheGeometry(pts, segs)
    g.computeVertexNormals()
    return g
  })

/** Lattice box truss along +y (chords, horizontals and diagonals), merged. */
export const trussGeometry = (len, w = 0.29, bay = 0.5, chordR = 0.024, braceR = 0.011) =>
  memo(`truss:${len.toFixed(2)}:${w}:${bay}`, () => {
    const parts = []
    const h = w / 2
    const corners = [
      [h, h],
      [-h, h],
      [-h, -h],
      [h, -h],
    ]
    for (const [x, z] of corners) {
      const c = new THREE.CylinderGeometry(chordR, chordR, len, 8, 1)
      c.translate(x, len / 2, z)
      parts.push(c)
    }
    const n = Math.max(1, Math.round(len / bay))
    const step = len / n
    const strut = (a, b) => {
      const va = new THREE.Vector3(...a)
      const vb = new THREE.Vector3(...b)
      const d = vb.clone().sub(va)
      const g = new THREE.CylinderGeometry(braceR, braceR, d.length(), 6, 1)
      g.translate(0, d.length() / 2, 0)
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))
      g.translate(...a)
      parts.push(g)
    }
    for (let i = 0; i <= n; i++) {
      const y = i * step
      for (let k = 0; k < 4; k++) {
        const [x0, z0] = corners[k]
        const [x1, z1] = corners[(k + 1) % 4]
        strut([x0, y, z0], [x1, y, z1])
        if (i < n) strut(k % 2 ? [x0, y, z0] : [x0, y + step, z0], k % 2 ? [x1, y + step, z1] : [x1, y, z1])
      }
    }
    const merged = mergeGeometries(parts.map((g) => g.toNonIndexed()))
    merged.computeVertexNormals()
    return merged
  })

/* ---------------------------------------------------------------- lettering */

const glyphAdvance = (ch, size) => ((FONT.data.glyphs[ch]?.ha ?? 0) * size) / FONT.data.resolution

/** One TextGeometry per character so each letter can carry its own coloured return. */
export const letterGeometries = (text, cap, depth, bevel = 0.012) =>
  memo(`letters:${text}:${cap.toFixed(4)}:${depth}:${bevel}`, () => {
    const size = cap / CAP
    let x = 0
    const out = []
    for (const ch of text) {
      if (ch !== ' ') {
        const g = new TextGeometry(ch, { font: FONT, size, depth: Math.max(0.002, depth - 2 * bevel), curveSegments: 8, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelSegments: 2 })
        g.translate(x, 0, -(depth - 2 * bevel) / 2)
        g.computeVertexNormals()
        out.push({ ch, geo: g, x })
      }
      x += glyphAdvance(ch, size)
    }
    return { items: out, width: x }
  })

/** Single merged text geometry (signs). */
export const textGeometry = (text, cap, depth, bevel = 0.008) =>
  memo(`text:${text}:${cap.toFixed(4)}:${depth}:${bevel}`, () => {
    const g = new TextGeometry(text, { font: FONT, size: cap / CAP, depth: Math.max(0.002, depth - 2 * bevel), curveSegments: 6, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelSegments: 2 })
    g.computeBoundingBox()
    const bb = g.boundingBox
    g.translate(-(bb.max.x + bb.min.x) / 2, 0, -(depth - 2 * bevel) / 2)
    g.computeVertexNormals()
    return g
  })
