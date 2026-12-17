/**
 * PORTAL MATHS — pure functions (no three.js) shared by the 3D model, the viewer UI,
 * the dimension annotations, the cost estimate and scripts/verify.mjs.
 * Every mesh of Options A and B is built from the layouts below, so the dimensions the
 * viewer annotates and verify checks are the dimensions of the geometry itself.
 * All values in metres unless stated.
 */
import { SITE } from '../config/dimensions.js'

export const SQFT_PER_M2 = 10.7639
export const SHEET_M2 = 2.4384 * 1.2192 // 8 ft × 4 ft board
export const ARCH_N = 3.0 // superellipse exponent: 2 = ellipse, higher = squarer "squircle" crown
export const PLINTH_TOP = 0.55

/**
 * Sculpture heights in metres, feet to top, measured from the mascot models in the viewer
 * (Box3 of each mesh group) and rounded up.
 */
export const MASCOT_H = { cosmo: 2.3, pixel: 1.75, bolt: 1.85, bubbles: 1.75 }

/** Superellipse crown from (−a, spring) over the top to (a, spring). */
export function superArch(a, spring, rise, n = ARCH_N, segs = 56) {
  const pts = []
  for (let i = 0; i <= segs; i++) {
    const u = i / segs
    const t = Math.PI - u * Math.PI
    const c = Math.cos(t)
    const s = Math.sin(t)
    pts.push([a * Math.sign(c) * Math.abs(c) ** (2 / n), spring + rise * Math.abs(s) ** (2 / n)])
  }
  return pts
}

/** Height of a superellipse crown at offset x (or the spring height outside it). */
export function archHeightAt(x, a, spring, rise, n = ARCH_N) {
  const r = Math.min(1, Math.abs(x) / a)
  return spring + rise * (1 - r ** n) ** (1 / n)
}

/** Inverted-U outline of one arch frame standing on y = base. Counter-clockwise. */
export function archOutline(L, base = 0, segs = 56) {
  const outer = superArch(L.outerHalf, L.spring, L.outerRise, L.outerN ?? ARCH_N, segs)
  const inner = superArch(L.innerHalf, L.spring, L.innerRise, L.innerN ?? ARCH_N, segs).reverse()
  return [[L.outerHalf, base], ...[...outer].reverse(), [-L.outerHalf, base], [-L.innerHalf, base], ...[...inner].reverse(), [L.innerHalf, base]]
}

export function polyArea(pts) {
  let a = 0
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    a += x1 * y2 - x2 * y1
  }
  return Math.abs(a / 2)
}

export function pathLength(pts, closed = false) {
  let l = 0
  const n = closed ? pts.length : pts.length - 1
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    l += Math.hypot(x2 - x1, y2 - y1)
  }
  return l
}

/** Inner edge of an arch frame: up the left jamb, over the crown, down the right jamb. */
export function innerEdge(L, base = 0) {
  return [[-L.innerHalf, base], ...superArch(L.innerHalf, L.spring, L.innerRise, L.innerN ?? ARCH_N), [L.innerHalf, base]]
}

/* ---------------------------------------------------------------- superellipse "oval" rings (B) */

/** Half-width of an oval (centre height cy, semi-axes a, b, exponent n) at height y. */
export function xAtOval(a, b, cy, n, y) {
  const r = Math.abs(y - cy) / b
  return r >= 1 ? 0 : a * (1 - r ** n) ** (1 / n)
}

/** Points along an oval from its right end at y = yCut, over the top, to its left end at y = yCut. */
export function ovalPts(a, b, cy, n, yCut, segs = 120) {
  const s0 = yCut < cy ? -Math.min(1, ((cy - yCut) / b) ** (n / 2)) : Math.min(1, ((yCut - cy) / b) ** (n / 2))
  const t0 = Math.asin(s0)
  const t1 = Math.PI - t0
  const pts = []
  for (let i = 0; i <= segs; i++) {
    const t = t0 + ((t1 - t0) * i) / segs
    const c = Math.cos(t)
    const s = Math.sin(t)
    pts.push([a * Math.sign(c) * Math.abs(c) ** (2 / n), cy + b * Math.sign(s) * Math.abs(s) ** (2 / n)])
  }
  pts[0][1] = yCut
  pts[segs][1] = yCut
  return pts
}

/** Closed outline of an oval band cut flat at y = yCut (outer curve right→left, inner curve back). */
export function ovalBand(R, yCut = R.yCut, segs = 120) {
  const outer = ovalPts(R.Ao, R.Bo, R.cy, R.n, yCut, segs)
  const inner = ovalPts(R.Ai, R.Bi, R.cy, R.n, yCut, segs).reverse()
  return [...outer, ...inner]
}

/* ============================================================== A · SIGNATURE PORTAL */
// Revision 5: the round-1 design (telescoping squircle arch layers, logo crest with a ringed-planet "O",
// planet pylon) fitted under 14 ft, with the innermost layer carried on to the hall as an arched vault.
const A_SIDE = 0.5 // the innermost layer's jambs stand 500 mm clear of the passage envelope
const A_HEAD = 0.04 // the innermost arch passes 40 mm above the envelope's top corners
export const A_RISE = 0.5 // every arch rises half its half-width above its spring line (one squircle family)
const A_VSTEP = 0.06 // crown step from one layer to the next
const A_FRONT_N = 5 // the front layer's squarer, façade-like outer silhouette that carries the crest
const A_CREST_GAP = 0.04 // crest underside: this far above the front layer's inner edge
const A_CREST_UP = 0.12 // the crest stands this far above the front layer's crown
export const A_THE = 0.2 // "THE" cap height, standing on the crest
const A_TOP_ACCENT = 0.23 // "THE" and the crest star stand on the crest, up to the overall height
const VAULT = { band: 0.22, t: 0.12, skin: 0.11, endBand: 0.42, endT: 0.3 }

/**
 * Telescoping layers, index 0 = front (largest), last = innermost (it governs the clear opening).
 * Each layer is a squircle arch rising A_RISE × its half-width; the layers step out by `layerStep`
 * per side and A_VSTEP at the crown. The front layer's outer edge is squarer and sits just under the crest.
 */
export function portalLayers(d) {
  const n = d.layers
  const W2 = d.clearWidth / 2
  const a0 = W2 + A_SIDE
  const f0 = (1 - (W2 / a0) ** ARCH_N) ** (1 / ARCH_N)
  const peak0 = d.clearHeight + A_HEAD + (1 - f0) * A_RISE * a0
  const frontOuterPeak = d.overallHeight - A_TOP_ACCENT - A_CREST_UP
  const layers = []
  for (let i = 0; i < n; i++) {
    const g = n - 1 - i
    const innerHalf = a0 + g * d.layerStep
    const innerPeak = peak0 + g * A_VSTEP
    const innerRise = A_RISE * innerHalf
    const spring = innerPeak - innerRise
    const front = i === 0
    const outerHalf = innerHalf + d.band
    // layers behind the front one stay under it (their crowns are hidden behind the front layer)
    const outerPeak = front ? frontOuterPeak : Math.min(innerPeak + d.band, frontOuterPeak - 0.08 * i)
    layers.push({
      i,
      innerN: ARCH_N,
      outerN: front ? A_FRONT_N : ARCH_N,
      innerHalf,
      innerRise,
      innerPeak,
      spring,
      outerHalf,
      outerRise: outerPeak - spring,
      outerPeak,
      thickness: d.thickness,
      z: ((n - 1) / 2 - i) * d.layerSpacing,
    })
  }
  return layers
}

/** Two-layer exit gate in the round-1 language (band 0.62, step 0.32), sized to stay under the height limit. */
export function exitLayers(clearWidth, clearHeight, band = 0.62, step = 0.32, spacing = 0.9, thickness = 0.36) {
  return [0, 1].map((i) => {
    const g = 1 - i
    const innerHalf = clearWidth / 2 + g * step
    const innerPeak = clearHeight + g * step
    const innerRise = innerHalf * 0.62
    const spring = innerPeak - innerRise
    const outerHalf = innerHalf + band
    const outerRise = innerRise + band + (i === 0 ? 0.32 : 0)
    return { i, innerHalf, innerRise, innerPeak, spring, outerHalf, outerRise, outerPeak: spring + outerRise, thickness, z: (0.5 - i) * spacing }
  })
}

/** Evenly spaced members between z0 (first) and zStop (exclusive), close to the requested spacing (at most 8% over). */
function spaced(z0, zStop, want) {
  const span = z0 - zStop
  if (span < 0.6) return { zs: [], spacing: 0 }
  let count = Math.max(1, Math.round(span / want))
  while (span / count > want * 1.08) count++
  const spacing = span / count
  return { zs: Array.from({ length: count }, (_, k) => z0 - k * spacing), spacing }
}

/** Points of an arch outline offset outwards by `off` from an opening, with straight legs down to the floor. */
export function vaultProfile(o, off = 0, segs = 64) {
  const a = o.innerHalf + off
  return [[-a, 0], ...superArch(a, o.spring, o.innerRise + off, o.innerN ?? ARCH_N, segs), [a, 0]]
}

export function layoutA(d) {
  const L = portalLayers(d)
  const front = L[0]
  const inner = L[L.length - 1]
  const exit = exitLayers(d.exitClearWidth, d.exitClearHeight)
  const exitHalf = exit[0].outerHalf
  const frontZ = front.z + d.thickness / 2
  const backZ = inner.z - d.thickness / 2
  const W2 = d.clearWidth / 2

  // logo crest on the front layer's crown: its underside follows the front layer's inner edge, it stands
  // A_CREST_UP above the front crown, and "THE" + a star stand on it up to the overall height
  const crestTop = d.overallHeight - A_TOP_ACCENT
  const bottomAt = (x) => archHeightAt(x, front.innerHalf, front.spring, front.innerRise, ARCH_N) + A_CREST_GAP
  const crestBottom = bottomAt(0)
  const crestH = crestTop - crestBottom
  // event line under the logo on the crest when there is room, otherwise on the fronts of the front plinths
  const fairOnCrest = crestH >= 0.62
  const fairCap = fairOnCrest ? Math.min(0.13, Math.max(0.09, crestH * 0.15)) : 0.13
  const fairBase = crestBottom + 0.06
  const logoBottom = fairOnCrest ? fairBase + fairCap + 0.05 : crestBottom + 0.07
  // planet "O" = 1.22 × the letter, centred on the letters: 0.11 L below the baseline, 1.11 L above it
  const logoLetter = Math.max(0.05, Math.min(d.logoLetter, (crestTop - 0.05 - logoBottom) / 1.22))
  const baseline = logoBottom + 0.11 * logoLetter
  const crest = {
    top: crestTop,
    bottom: crestBottom,
    bottomAt,
    height: crestH,
    fairOnCrest,
    fairCap,
    fairBase,
    baseline,
    logoLetter,
    span: 2 * front.innerHalf * 0.78, // the logo stays within the middle of the front opening
    planetTop: baseline + 1.11 * logoLetter,
    theCap: A_THE,
    starR: 0.15,
    starY: crestTop + 0.07,
    plinthW: d.band + 0.36,
  }

  // the arched vault: the innermost layer's opening carried on to the hall — spectrum ribs of the same
  // opening, a printed stretch-fabric skin on their mid-line, and an end frame at the hall entrance line
  const hallZ = frontZ - d.hallDistance
  const rib = {
    innerHalf: inner.innerHalf,
    innerRise: inner.innerRise,
    innerPeak: inner.innerPeak,
    innerN: ARCH_N,
    outerHalf: inner.innerHalf + VAULT.band,
    outerRise: inner.innerRise + VAULT.band,
    outerPeak: inner.innerPeak + VAULT.band,
    outerN: ARCH_N,
    spring: inner.spring,
    thickness: VAULT.t,
    band: VAULT.band,
  }
  const endBand = Math.min(VAULT.endBand, d.overallHeight - 0.05 - inner.innerPeak)
  const end = {
    ...rib,
    outerHalf: inner.innerHalf + endBand,
    outerRise: inner.innerRise + endBand,
    outerPeak: inner.innerPeak + endBand,
    thickness: VAULT.endT,
    band: endBand,
    z: hallZ + SITE.hallGap + VAULT.endT / 2,
  }
  const endFront = end.z + VAULT.endT / 2
  const { zs: ribZs, spacing: ribSpacing } = spaced(backZ - VAULT.t / 2 - 0.03, end.z, d.ribSpacing)
  const skin = { innerHalf: inner.innerHalf + VAULT.skin, innerRise: inner.innerRise + VAULT.skin, spring: inner.spring, innerN: ARCH_N, off: VAULT.skin }
  const vault = {
    z0: backZ,
    z1: endFront,
    length: backZ - endFront,
    ribZs,
    ribSpacing,
    skin,
    skinTop: inner.innerPeak + VAULT.skin,
    profileLength: pathLength(vaultProfile(inner, VAULT.skin)),
    baseX: inner.innerHalf + VAULT.band / 2,
  }

  const pylonX = -(front.outerHalf + d.wingGap + 1.2)
  const exitX = front.outerHalf + d.wingGap + exitHalf
  return {
    W2,
    layers: L,
    front,
    inner,
    exit,
    portalHalf: front.outerHalf,
    nestDepth: frontZ - backZ,
    frontZ,
    backZ,
    hallZ,
    crest,
    logoBase: baseline,
    logoTop: crest.planetTop,
    rib,
    end,
    vault,
    extensionLength: backZ - (hallZ + SITE.hallGap),
    pylonX,
    exitX,
    exitHalf,
    boltX: exitX + exitHalf + 0.9,
    mascotX: front.outerHalf + 1.05, // the mascot slabs stand clear of the front plinths
  }
}

/* ============================================================== B · COSMIC GATEWAY */
// Revision 5: the round-1 design (open circular ring on launch pads, two tilted orbit arcs pinned to it
// like a gyroscope, a logo bridge across the ring) fitted under 14 ft, with the ring's opening carried
// on to the hall as a round tunnel of hoops.
const B_SIDE = 0.1 // launch pads stand 100 mm clear of the passage envelope
const B_MARGIN = 0.04 // the ring's inner circle passes 40 mm outside the envelope's top corners
const B_CY_MAX = 1.3 // ring centre height cap (keeps the ring a ring rather than a tall arch)
export const B_ARC_R = 0.075 // orbit arc tube Ø 150 mm
const B_RING_T = 0.5
const B_PAD = { w: 1.9, d: 1.4 }
const B_HOOP = { band: 0.14, t: 0.12, skin: 0.07, endBand: 0.3, endT: 0.25, railR: 0.0225 }
export const B_RAIL_ANGLES = [35, 62, 90, 118, 145]

/** Lowest centre-line height of a tilted orbit arc anywhere over |x| ≤ xMax (arc = half circle radius R tilted by t). */
export function orbitLowOver(o, xMax) {
  const c = Math.min(1, xMax / o.R)
  return o.cy + o.R * Math.sqrt(1 - c * c) * Math.cos(o.tilt)
}

export function layoutB(d) {
  const W2 = d.clearWidth / 2
  const H = d.clearHeight
  const T = d.overallHeight
  const b = d.ringBand
  // the ring's top touches the overall height; its centre is set as high as the envelope's top corners allow
  const K = T - b - B_MARGIN
  const cMax = (K * K - H * H - W2 * W2) / (2 * (K - H))
  // … and low enough that the tunnel (the same circle, cut by the floor) is still 120 mm wider than the passage at floor level
  const F = T - b
  const cFloor = (F * F - (W2 + 0.12) ** 2) / (2 * F)
  const cy = Math.max(PLINTH_TOP + 0.05, Math.min(B_CY_MAX, cMax, cFloor))
  const Ro = T - cy
  const Ri = Ro - b
  const Rm = Ro - b / 2
  const halfGap = Math.acos(Math.min(1, (cy - PLINTH_TOP) / Rm)) // the band's mid-line lands on the pads
  const gapAngle = (2 * halfGap * 180) / Math.PI

  // launch pads under the ring's feet, outside the passage
  const padIn = Math.max(W2 + B_SIDE, Rm * Math.sin(halfGap) - B_PAD.w / 2)
  const pads = { inner: padIn, x: padIn + B_PAD.w / 2, w: B_PAD.w, d: B_PAD.d, h: PLINTH_TOP, z: B_PAD.d / 2 - B_RING_T / 2 }

  // two orbit arcs (half circles about the ring centre, tilted ±t about the x axis); their crowns reach the overall height
  const tilt = (d.orbitTilt * Math.PI) / 180
  const R = (T - cy - B_ARC_R) / Math.cos(tilt)
  const orbit = { R, r: B_ARC_R, tilt, cy, crownY: cy + R * Math.cos(tilt), reach: R * Math.sin(tilt), bracket: R - Ro }

  // logo bridge across the ring, in front of it: above the passage, below the arcs as seen from the front
  const bottom = H + 0.08
  const top = bottom + d.bridgeHeight
  const tr = top - cy
  const ellHalf = R * Math.sqrt(Math.max(0, 0.9 - (tr / (R * Math.cos(tilt))) ** 2))
  const ringHalf = Math.sqrt(Math.max(0, Ro * Ro - tr * tr)) - 0.05
  const bridge = { bottom, top, h: d.bridgeHeight, half: Math.max(0.5, Math.min(ellHalf, ringHalf)), depth: 0.3, z: B_RING_T / 2 + 0.02 + 0.15 }

  const frontZ = B_RING_T / 2
  const backZ = -B_RING_T / 2
  const hallZ = frontZ - d.hallDistance

  // the round tunnel: hoops of the ring's own opening, a fabric skin, LED orbit rails, a hall ring
  const rt = Ri
  const hoop = { innerR: rt, outerR: rt + B_HOOP.band, skinR: rt + B_HOOP.skin, t: B_HOOP.t, band: B_HOOP.band, cy }
  const endBand = Math.min(B_HOOP.endBand, T - 0.05 - cy - rt)
  const hallRing = { innerR: rt, outerR: rt + endBand, band: endBand, t: B_HOOP.endT, cy, z: hallZ + SITE.hallGap + B_HOOP.endT / 2 }
  const endFront = hallRing.z + B_HOOP.endT / 2
  const { zs: hoopZs, spacing: hoopSpacing } = spaced(backZ - B_HOOP.t / 2 - 0.03, hallRing.z, d.hoopSpacing)
  const railR = rt + 0.035
  const rails = B_RAIL_ANGLES.map((deg) => {
    const a = (deg * Math.PI) / 180
    return [railR * Math.cos(a), cy + railR * Math.sin(a)]
  })
  const footX = Math.sqrt(Math.max(0, (rt + B_HOOP.band / 2) ** 2 - cy * cy))
  const tunnel = { z0: backZ, z1: endFront, length: backZ - endFront, hoopZs, hoopSpacing, hoop, rails, railR: B_HOOP.railR, footX, floorHalf: Math.sqrt(Math.max(0, rt * rt - cy * cy)) }

  const exit = exitLayers(d.exitClearWidth, d.exitClearHeight)
  const exitHalf = exit[0].outerHalf
  const portalHalf = Math.max(Ro, pads.inner + pads.w, R + B_ARC_R)
  const exitX = portalHalf + d.wingGap + exitHalf
  return {
    W2,
    cy,
    Ro,
    Ri,
    Rm,
    band: b,
    halfGap,
    gapAngle,
    ringT: B_RING_T,
    ringClear: cy + Math.sqrt(Math.max(0, Ri * Ri - W2 * W2)),
    pads,
    orbit,
    bridge,
    tunnel,
    hallRing,
    clearWidth: d.clearWidth,
    top: T,
    frontZ,
    backZ,
    hallZ,
    nestDepth: frontZ - backZ,
    extensionLength: backZ - (hallZ + SITE.hallGap),
    exit,
    exitHalf,
    portalHalf,
    beaconX: -(portalHalf + d.wingGap + 0.6),
    exitX,
    boltX: exitX + exitHalf + 0.9,
    mascotX: portalHalf + 0.9,
    depth: B_RING_T,
  }
}

/* ============================================================== C · MODULAR WONDER GATE */
// C · tunnel section: hired box truss frames inside printed fabric walls under a solid roof
const C_SIDE = 0.1 // tower / tunnel wall inner faces stand 100 mm clear of the passage envelope
const C_HEAD = 0.08 // header truss & tunnel ceiling stand 80 mm above the clear height
const C_TRUSS = 0.29
const C_WALL = 0.36 // wall build-up: 290 truss leg + fabric skins both sides
const C_ROOF = 0.34
const C_RIB = { in: 0.04, out: 0.06, d: 0.3 } // portal frames: proud of the walls & roof, LED on the inner edge

export function layoutC(d) {
  const W2 = d.clearWidth / 2
  const H = d.clearHeight
  const top = d.overallHeight
  const tw = d.towerWidth
  const xi = W2 + C_SIDE // inner faces of the towers and of the tunnel walls
  const towerX = xi + tw / 2
  const portalHalf = towerX + tw / 2 + 0.2 // the fascia overhangs the towers by 200 mm
  const headerY = H + C_HEAD // underside of the header truss = bottom edge of the fascia
  const fasciaBottom = headerY
  const fasciaH = top - fasciaBottom // the level top of the fascia over the logo sits at the overall height
  // round 1: the event line runs along the fascia under the logo light-box
  const fairCap = Math.min(0.2, Math.max(0.1, (fasciaH - 0.6) * 0.22))
  const fairBase = fasciaBottom + 0.1
  const logoBottom = fairBase + fairCap + 0.1
  const logoBoxH = Math.max(0.3, top - 0.08 - logoBottom)
  const fz = tw / 2 + 0.12 // fascia plane, in front of the tower wraps
  const frontZ = fz + 0.1
  const hallZ = frontZ - d.hallDistance
  const exitHalf = d.exitClearWidth / 2 + 0.4

  // the gate opening carried on to the hall as an enclosed tunnel
  const z0 = -tw / 2 // walls start behind the towers
  const roofZ0 = -C_TRUSS / 2 // the roof starts right behind the header truss
  const z1 = hallZ + SITE.hallGap
  const yc = H + C_HEAD
  // frames evenly spaced from right behind the towers to the hall end, both ends included
  const fFirst = z0 - C_RIB.d / 2
  const fLast = z1 + C_RIB.d / 2
  let nBays = Math.max(1, Math.round((fFirst - fLast) / d.frameSpacing))
  while ((fFirst - fLast) / nBays > d.frameSpacing * 1.08) nBays++
  const frameSpacing = (fFirst - fLast) / nBays
  const frameZs = Array.from({ length: nBays + 1 }, (_, k) => fFirst - k * frameSpacing)
  const bays = frameZs.slice(1).map((z, i) => (frameZs[i] + z) / 2)
  const tunnel = {
    xi,
    xo: xi + C_WALL,
    yc,
    yr: yc + C_ROOF,
    z0,
    roofZ0,
    z1,
    length: z0 - z1,
    frameZs,
    frameSpacing,
    rib: C_RIB,
    portholes: bays.filter((z) => z < z0 - 0.6),
    portholeR: 0.28,
    portholeY: Math.min(1.5, yc - 0.6),
  }
  const exitX = portalHalf + d.wingGap + exitHalf
  return {
    W2,
    xi,
    towerX,
    towerTop: top - 0.15,
    portalHalf,
    headerY,
    trussW: C_TRUSS,
    fasciaBottom,
    fasciaH,
    fasciaW: 2 * portalHalf,
    fairCap,
    fairBase,
    logoBottom,
    logoBoxH,
    fz,
    top,
    frontZ,
    backZ: z0,
    hallZ,
    tunnel,
    extensionLength: z0 - z1,
    exitX,
    exitHalf,
    exitHeadroom: d.exitClearHeight - 0.1, // the sign panel hangs 100 mm below the exit opening height
    exitTop: d.exitClearHeight + 0.7,
    mascotX: portalHalf + 0.9,
    reliefZ: fz + 0.9,
    depth: 0.6,
  }
}

export function layoutFor(variant, d) {
  return variant === 'A' ? layoutA(d) : variant === 'B' ? layoutB(d) : layoutC(d)
}

/* ============================================================== HEIGHTS, ENVELOPE, CLEARANCES */

/** Top of every element (m). Used for the 14 ft check; the viewer also measures the meshes. */
export function elementTops(variant, d) {
  if (variant === 'A') {
    const lay = layoutA(d)
    const c = lay.crest
    return [
      { name: 'Front layer', top: lay.front.outerPeak },
      { name: 'Telescoping layers', top: Math.max(...lay.layers.slice(1).map((l) => l.outerPeak)) },
      { name: 'Logo crest', top: c.top },
      { name: '“THE” on the crest', top: c.top + 0.005 + c.theCap },
      { name: 'Crest star', top: c.starY + c.starR },
      { name: 'Planet “O”', top: c.planetTop },
      { name: 'Vault ribs', top: lay.rib.outerPeak },
      { name: 'Vault skin', top: lay.vault.skinTop },
      { name: 'Hall end frame', top: lay.end.outerPeak },
      { name: 'Planet pylon (planet on top)', top: d.towerHeight + 0.12 + d.planetDia },
      { name: 'Exit gate', top: lay.exit[0].outerPeak },
      { name: 'COSMO on plinth', top: 0.35 + MASCOT_H.cosmo },
      { name: 'PIXEL on plinth', top: 0.45 + MASCOT_H.pixel },
      { name: 'BUBBLES on plinth', top: 0.42 + MASCOT_H.bubbles },
      { name: 'BOLT on plinth', top: 0.3 + MASCOT_H.bolt },
      { name: 'Orbit wall & star', top: 1.92 },
    ]
  }
  if (variant === 'B') {
    const lay = layoutB(d)
    const t = lay.tunnel
    return [
      { name: 'Open ring', top: lay.cy + lay.Ro },
      { name: 'Orbit arcs (crowns)', top: lay.orbit.crownY + lay.orbit.r },
      { name: 'Crown struts', top: lay.orbit.crownY + 0.05 },
      { name: 'Logo bridge', top: lay.bridge.top },
      { name: 'Tunnel hoops', top: lay.cy + t.hoop.outerR },
      { name: 'Tunnel skin', top: lay.cy + t.hoop.skinR },
      { name: 'Hall ring', top: lay.cy + lay.hallRing.outerR },
      { name: 'Planet beacon (planet on top)', top: d.beaconHeight + d.planetDia - 0.05 },
      { name: 'Exit gate', top: lay.exit[0].outerPeak },
      { name: 'COSMO on plinth', top: 0.35 + MASCOT_H.cosmo },
      { name: 'PIXEL on plinth', top: PLINTH_TOP + MASCOT_H.pixel },
      { name: 'BUBBLES on plinth', top: PLINTH_TOP + MASCOT_H.bubbles },
      { name: 'BOLT on plinth', top: 0.3 + MASCOT_H.bolt },
    ]
  }
  const lay = layoutC(d)
  return [
    { name: 'Shaped fascia & logo light-box', top: lay.fasciaBottom + lay.fasciaH },
    { name: 'Fabric tower wraps', top: lay.towerTop },
    { name: 'Goalpost header truss', top: lay.headerY + lay.trussW },
    { name: 'Tunnel roof', top: lay.tunnel.yr },
    { name: 'Tunnel portal frames', top: lay.tunnel.yr + lay.tunnel.rib.out },
    { name: 'Exit gate & sign', top: lay.exitTop },
    { name: 'COSMO relief (tallest standee)', top: 2.4 },
  ]
}

/** Smallest half-width of a circle (radius r, centre height cy) over heights y0..y1, minus W2. */
function circleSide(r, cy, y0, y1, W2) {
  let m = 99
  for (let y = y0; y <= y1 + 1e-9; y += 0.01) m = Math.min(m, Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)) - W2)
  return m
}

/**
 * The clear passage envelope is a box clearWidth wide × clearHeight high running the whole way
 * from the approach, through the gateway and the tunnel, to the hall entrance line. Each test
 * asks whether one element keeps out of it.
 */
export function envelopeChecks(variant, d) {
  const W2 = d.clearWidth / 2
  const H = d.clearHeight
  const out = []
  const opening = (name, L) => {
    const side = L.innerHalf - W2
    const head = archHeightAt(W2, L.innerHalf, L.spring, L.innerRise, L.innerN ?? ARCH_N) - H
    out.push({ name, ok: side >= -1e-6 && head >= -1e-6, margin: Math.min(side, head) })
  }
  if (variant === 'A') {
    const lay = layoutA(d)
    lay.layers.forEach((L, i) => opening(i === 0 ? 'Front layer opening' : `Layer ${i + 1} opening`, L))
    const crest = lay.crest.bottomAt(W2) - H
    out.push({ name: 'Logo crest underside', ok: crest >= 0, margin: crest })
    opening('Vault ribs', lay.rib)
    opening('Vault skin', lay.vault.skin)
    opening('Hall end frame', lay.end)
    out.push({ name: 'Vault rib feet', ok: lay.vault.baseX - 0.18 >= W2, margin: lay.vault.baseX - 0.18 - W2 })
    out.push({ name: 'Layer plinths', ok: lay.inner.innerHalf >= W2, margin: lay.inner.innerHalf - W2 })
    return out
  }
  if (variant === 'B') {
    const lay = layoutB(d)
    const o = lay.orbit
    const t = lay.tunnel
    const ringEndY = lay.cy - lay.Ri * Math.cos(lay.halfGap)
    const ringSide = circleSide(lay.Ri, lay.cy, Math.max(0, ringEndY), H, W2)
    out.push({ name: 'Ring inner edge', ok: ringSide >= 0, margin: ringSide })
    out.push({ name: 'Launch-pad plinths', ok: lay.pads.inner >= W2, margin: lay.pads.inner - W2 })
    out.push({ name: 'Logo bridge underside', ok: lay.bridge.bottom >= H, margin: lay.bridge.bottom - H })
    const arcLow = orbitLowOver(o, W2 + o.r) - o.r - H
    out.push({ name: 'Orbit arcs (lowest point over the passage)', ok: arcLow >= 0, margin: arcLow })
    const arcTunnel = o.R * Math.cos(o.tilt) - o.r - t.hoop.outerR
    out.push({ name: 'Rear orbit arc clear of the tunnel hoops', ok: arcTunnel >= 0.05, margin: arcTunnel - 0.05 })
    const hoopSide = circleSide(t.hoop.innerR, lay.cy, 0, H, W2)
    out.push({ name: 'Tunnel hoops (floor to clear height)', ok: hoopSide >= 0, margin: hoopSide })
    out.push({ name: 'Tunnel hoop feet', ok: t.footX - 0.15 >= W2, margin: t.footX - 0.15 - W2 })
    const railLow = Math.min(...t.rails.map(([x, y]) => (Math.abs(x) <= W2 + t.railR ? y - t.railR - H : 99)))
    const railSide = Math.min(...t.rails.map(([x, y]) => (y - t.railR < H ? Math.abs(x) - t.railR - W2 : 99)))
    out.push({ name: 'Tunnel LED orbit rails', ok: railLow >= 0 && railSide >= 0, margin: Math.min(railLow, railSide) })
    const hallSide = circleSide(lay.hallRing.innerR, lay.cy, 0, H, W2)
    out.push({ name: 'Hall ring opening', ok: hallSide >= 0, margin: hallSide })
    return out
  }
  const lay = layoutC(d)
  const t = lay.tunnel
  out.push({ name: 'Gate towers (inner faces)', ok: lay.xi >= W2, margin: lay.xi - W2 })
  out.push({ name: 'Header truss & fascia underside', ok: lay.headerY >= H, margin: lay.headerY - H })
  out.push({ name: 'Tunnel walls (inner face of the portal frames)', ok: t.xi - t.rib.in >= W2, margin: t.xi - t.rib.in - W2 })
  out.push({ name: 'Tunnel ceiling (underside of the portal frames)', ok: t.yc - t.rib.in >= H, margin: t.yc - t.rib.in - H })
  return out
}

/** Clearances used by the info panels, the title block and scripts/verify.mjs. */
export function clearances(variant, d) {
  const tops = elementTops(variant, d)
  const env = envelopeChecks(variant, d)
  const common = {
    entryWidth: d.clearWidth,
    designClearHeight: d.clearHeight,
    envelopeOk: env.every((e) => e.ok),
    envelope: env,
    overallHeight: Math.max(...tops.map((t) => t.top)),
    tops,
    hallGap: SITE.hallGap,
  }
  const W2 = d.clearWidth / 2
  if (variant === 'A') {
    const lay = layoutA(d)
    const ex = lay.exit[1]
    const openings = [...lay.layers, lay.rib, lay.end]
    return {
      ...common,
      clearHeight: Math.min(...openings.map((L) => archHeightAt(W2, L.innerHalf, L.spring, L.innerRise, L.innerN ?? ARCH_N))),
      gatewayWidth: 2 * lay.portalHalf,
      overallWidth: lay.boltX + 0.6 - (lay.pylonX - 2.0),
      depth: lay.frontZ - lay.hallZ,
      extensionLength: lay.extensionLength,
      exitWidth: 2 * ex.innerHalf,
      exitHeadroom: archHeightAt(ex.innerHalf - 0.4, ex.innerHalf, ex.spring, ex.innerRise),
    }
  }
  if (variant === 'B') {
    const lay = layoutB(d)
    const ex = lay.exit[1]
    const hoopAt = lay.cy + Math.sqrt(Math.max(0, lay.tunnel.hoop.innerR ** 2 - W2 * W2))
    return {
      ...common,
      clearHeight: Math.min(lay.ringClear, lay.bridge.bottom, hoopAt, orbitLowOver(lay.orbit, W2 + lay.orbit.r) - lay.orbit.r),
      gatewayWidth: 2 * lay.portalHalf,
      overallWidth: lay.boltX + 0.6 - (lay.beaconX - 1.2),
      depth: lay.frontZ - lay.hallZ,
      extensionLength: lay.extensionLength,
      exitWidth: 2 * ex.innerHalf,
      exitHeadroom: archHeightAt(ex.innerHalf - 0.4, ex.innerHalf, ex.spring, ex.innerRise),
    }
  }
  const lay = layoutC(d)
  const t = lay.tunnel
  return {
    ...common,
    clearHeight: Math.min(lay.headerY, t.yc - t.rib.in),
    gatewayWidth: 2 * lay.portalHalf,
    overallWidth: lay.exitX + lay.exitHalf + 1.8 - (-(lay.mascotX + 2.1) - 1.8),
    depth: lay.frontZ - lay.hallZ,
    extensionLength: lay.extensionLength,
    exitWidth: d.exitClearWidth,
    exitHeadroom: lay.exitHeadroom,
  }
}

/** Circle-arc length of a ring band's mid-line between the two feet (the gap at the bottom excluded). */
const ringArc = (r, halfGap) => r * (2 * Math.PI - 2 * halfGap)

/**
 * Parametric quantities that drive the cost estimate. Fabricated frames are measured
 * the way scenic fabricators usually quote: per square foot of frame face (one side);
 * the rate covers both faces, returns, framing and paint.
 */
export function quantities(variant, d) {
  const frames = (layers) => {
    let face = 0
    let led = 0
    let truss = 0
    for (const L of layers) {
      face += polyArea(archOutline(L))
      led += pathLength(innerEdge(L))
      truss += 2 * L.spring + 2 * L.outerHalf
    }
    return { face, led, truss }
  }
  const q = {}
  if (variant === 'A') {
    const lay = layoutA(d)
    const p = frames(lay.layers)
    const e = frames(lay.exit)
    const end = frames([lay.end])
    const v = lay.vault
    q.frameM2 = p.face + e.face + end.face
    q.ribs = v.ribZs.length
    q.ribM2 = polyArea(archOutline(lay.rib)) * q.ribs
    q.skinM2 = v.profileLength * v.length * 2 // printed outside + starfield inside
    q.ribBases = 2 * q.ribs
    q.ledRm = p.led + e.led + end.led + q.ribs * pathLength(innerEdge(lay.rib)) + v.length + d.towerHeight + 2 * lay.portalHalf * 0.6
    q.trussRm = p.truss + e.truss + end.truss + d.towerHeight
    q.floorM2 = (d.clearWidth + 1) * (d.hallDistance + 12) + 4
    q.layers = d.layers
  } else if (variant === 'B') {
    const lay = layoutB(d)
    const e = frames(lay.exit)
    const t = lay.tunnel
    const h = t.hoop
    const hoopArc = (r) => 2 * r * (Math.PI - Math.asin(Math.min(1, lay.cy / r))) // circle above the floor
    q.frameM2 = 0.5 * (lay.Ro ** 2 - lay.Ri ** 2) * (2 * Math.PI - 2 * lay.halfGap) + 2 * lay.bridge.half * lay.bridge.h + e.face + 0.5 * (lay.hallRing.outerR ** 2 - h.innerR ** 2) * 2 * Math.PI * 0.8
    q.ringM = ringArc(lay.Rm, lay.halfGap)
    q.orbitM = 2 * Math.PI * lay.orbit.R // two half circles
    q.hoops = t.hoopZs.length
    q.hoopM = q.hoops * hoopArc(h.innerR + h.band / 2)
    q.skinM2 = hoopArc(h.skinR) * t.length * 2
    q.railRm = t.rails.length * t.length
    q.hoopBases = 2 * q.hoops + 2
    q.ledRm = ringArc(lay.Ri, lay.halfGap) + ringArc(lay.Ro, lay.halfGap) + q.orbitM + e.led + q.hoops * hoopArc(h.innerR) + q.railRm + 2 * lay.bridge.half
    q.trussRm = e.truss + d.beaconHeight
    q.floorM2 = (d.clearWidth + 0.6) * (d.hallDistance + 12) + 4
  } else {
    const lay = layoutC(d)
    const t = lay.tunnel
    const span = 2 * t.xo
    const legH = lay.headerY + lay.trussW
    const frameTruss = 2 * t.yr + span // two legs + header per portal frame
    q.frames = t.frameZs.length
    q.trussRm = 2 * legH + 2 * lay.towerX + lay.trussW + q.frames * frameTruss + 2 * (d.exitClearHeight + 0.3) + d.exitClearWidth + 0.6
    q.fasciaM2 = lay.fasciaW * lay.fasciaH
    q.wrapM2 = 4 * d.towerWidth * lay.towerTop
    q.wallM2 = 2 * 2 * t.length * t.yr // both walls, both faces
    q.roofM2 = span * (t.roofZ0 - t.z1) * 2 // soffit + top skin
    q.portholes = 2 * t.portholes.length
    q.ledRm = lay.fasciaW + 2 * lay.towerTop + q.frames * (2 * t.yc + 2 * t.xi) + t.length
    q.floorM2 = (d.clearWidth + 0.6) * (d.hallDistance + 12) + 4
    q.bases = 2 * q.frames + 4
    q.portalHalf = lay.portalHalf
  }
  return q
}
