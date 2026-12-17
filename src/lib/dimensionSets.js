/**
 * DIMENSION ANNOTATIONS (pure). Every string is measured from the same layout objects the meshes
 * are built from (layoutA / layoutB / layoutC), so the annotation is the model's own geometry.
 * They are design dimensions, not verified site measurements.
 *
 * Item kinds:
 *   { a, b, label, caption, tick, off, ext }  dimension line a→b with end ticks and a label
 *   { poly, dashed, label, caption, at }      outline (e.g. the clear passage envelope)
 *   { note, at, label, caption }              label only (base sizes)
 */
import { layoutA, layoutB, layoutC, clearances, PLINTH_TOP } from './portalMath.js'
import { siteLayout } from './siteLayout.js'
import { dual } from './units.js'
import { SITE } from '../config/dimensions.js'

const X = [1, 0, 0]
const Y = [0, 1, 0]
const Z = [0, 0, 1]

function dim(a, b, caption, tick, opts = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  return { a, b, label: dual(len, opts.dp ?? 2), caption, tick, off: opts.off ?? [0, 0, 0], ext: opts.ext ?? [], strong: !!opts.strong }
}

function envelopeFront(W2, H, z) {
  return { poly: [[-W2, 0.02, z], [-W2, H, z], [W2, H, z], [W2, 0.02, z]], dashed: true }
}

/**
 * @param measured optional bounding box measured from the 3D meshes ({ variant, minX, maxX, … }); when
 *   given, the overall-width string uses it, so it matches the title block exactly.
 */
export function dimensionSet(view, variant, d, measured = null) {
  if (variant === 'C') return dimensionSetC(view, d, measured)
  if (variant !== 'A' && variant !== 'B') return []
  const s = siteLayout(variant, d)
  const c = clearances(variant, d)
  const W2 = d.clearWidth / 2
  const H = d.clearHeight
  const top = c.overallHeight
  const A = variant === 'A'
  const lay = A ? layoutA(d) : layoutB(d)
  const half = A ? lay.portalHalf : lay.Ro
  const outer = lay.portalHalf
  const hallZ = lay.hallZ
  const frontZ = lay.frontZ
  const out = []
  // the tunnel: where it starts, its top, its member positions
  const extTop = A ? lay.rib.outerPeak : lay.cy + lay.tunnel.hoop.outerR
  const members = A ? lay.vault.ribZs : lay.tunnel.hoopZs
  const memberName = A ? 'Rib spacing' : 'Hoop spacing'

  if (view === 'front') {
    const z = frontZ + 0.5
    const xh = -(outer + 0.8)
    out.push(dim([xh, 0, z], [xh, top, z], `Overall height · max 14′ 0″ (${dual(SITE.maxHeight)})`, X, { strong: true, ext: [[[-half + 0.6, top, z], [xh - 0.15, top, z]]], off: [-0.1, 0, 0] }))
    out.push(dim([-W2 + 0.4, 0, z], [-W2 + 0.4, H, z], 'Inner clear height · 8′–10′', X, { off: [0.15, 0.2, 0] }))
    out.push(dim([-W2, H - 0.25, z], [W2, H - 0.25, z], 'Clear passage width · configurable, venue opening to verify', Y, { off: [0, -0.3, 0] }))
    out.push({ ...envelopeFront(W2, H, z), label: null })
    const yW = top + 0.55
    out.push(dim([-half, yW, z], [half, yW, z], A ? 'Front layer width' : 'Ring diameter', Y, { ext: [[[-half, A ? lay.front.spring : lay.cy, z], [-half, yW + 0.12, z]], [[half, A ? lay.front.spring : lay.cy, z], [half, yW + 0.12, z]]] }))
    if (A) {
      out.push(dim([lay.front.innerHalf, 1.0, z], [half, 1.0, z], 'Layer band', Y, { off: [0, 0.22, 0] }))
      out.push(dim([-lay.inner.innerHalf, 0.35, z], [lay.inner.innerHalf, 0.35, z], 'Innermost layer opening', Y, { off: [0, 0.3, 0] }))
      out.push({ note: true, at: [lay.front.innerHalf + d.band / 2 + 0.2, 0.25, z], label: `${dual(d.band + 0.36)} × ${dual(d.thickness + 0.5)}`, caption: 'Plinth (base frame + ballast inside)' })
    } else {
      out.push(dim([lay.Ri, lay.cy, z], [lay.Ro, lay.cy, z], 'Ring band', Y, { off: [0, 0.22, 0] }))
      out.push(dim([-lay.orbit.R, lay.cy - 0.45, z], [lay.orbit.R, lay.cy - 0.45, z], 'Orbit arc span', Y, { off: [0, -0.25, 0] }))
      out.push(dim([lay.bridge.half + 0.25, lay.bridge.bottom, z], [lay.bridge.half + 0.25, lay.bridge.top, z], 'Logo bridge', X, { off: [0.3, 0, 0] }))
      out.push({ note: true, at: [lay.pads.x + 0.5, 0.2, z + 0.3], label: `${dual(lay.pads.w)} × ${dual(lay.pads.d)} × ${dual(PLINTH_TOP)}`, caption: 'Launch-pad plinth (ballast inside)' })
    }
  }

  if (view === 'side') {
    const x = Math.max(half, A ? lay.rib.outerHalf : lay.tunnel.hoop.outerR) + 0.7
    const zH = frontZ + (A ? 1.4 : 2.4)
    out.push(dim([x, 0, zH], [x, top, zH], 'Overall height · max 14′ 0″', Z, { strong: true, off: [0, 0, 0.2] }))
    const extStart = lay.backZ
    const hallFace = hallZ + SITE.hallGap
    out.push(dim([x, top + 1.25, frontZ], [x, top + 1.25, hallZ], 'Gateway front → hall entrance line · configurable', Y, { strong: true, ext: [[[x, top, frontZ], [x, top + 1.4, frontZ]], [[x, 0, hallZ], [x, top + 1.4, hallZ]]] }))
    out.push(dim([x, top + 0.55, extStart], [x, top + 0.55, hallFace], A ? 'Innermost layer extension (enclosed vault) to the hall' : 'Ring extension (enclosed round tunnel) to the hall', Y, { ext: [[[x, extTop, extStart], [x, top + 0.68, extStart]]] }))
    out.push(dim([x, 0.35, hallFace], [x, 0.35, hallZ], `${(SITE.hallGap * 1000).toFixed(0)} mm gap · free-standing, not fixed to the building`, Y, { dp: 2, off: [0, 0.35, -0.9] }))
    if (A) out.push(dim([x, 0.9, lay.layers[0].z], [x, 0.9, lay.layers[1].z], `Layer spacing (layer depth ${dual(d.thickness)})`, Y, { off: [0, -0.32, 0] }))
    else out.push(dim([x, lay.orbit.crownY + 0.25, lay.orbit.reach], [x, lay.orbit.crownY + 0.25, -lay.orbit.reach], 'Orbit arcs, front to back', Y, { off: [0, 0.2, 0] }))
    if (members.length >= 3) out.push(dim([x, 1.7, members[1]], [x, 1.7, members[2]], memberName, Y, { off: [0, 0.28, 0] }))
    out.push({ poly: [[x, H, frontZ + 1.0], [x, H, hallZ]], dashed: true, label: `Clear passage ${dual(H)} high`, caption: 'kept free all the way to the hall line', at: [x, H + 0.22, (frontZ + hallZ) / 2 + 2] })
  }

  if (view === 'top') {
    const y = top + 0.4
    out.push(dim([-half, y, frontZ + 1.2], [half, y, frontZ + 1.2], A ? 'Front layer width' : 'Ring diameter', Z, { off: [0, 0, 0.45] }))
    if (!A) out.push(dim([-lay.orbit.R, y, frontZ + 2.6], [lay.orbit.R, y, frontZ + 2.6], 'Orbit arc span', Z, { off: [0, 0, 0.45] }))
    out.push(dim([-W2, y, (frontZ + hallZ) / 2], [W2, y, (frontZ + hallZ) / 2], 'Clear passage width · configurable', Z, { off: [0, 0, 0.45] }))
    const x = outer + 1.0
    out.push(dim([x, y, frontZ], [x, y, hallZ], 'Gateway front → hall entrance line', X, { strong: true, ext: [[[half, y, hallZ], [x + 0.2, y, hallZ]], [[half, y, frontZ], [x + 0.2, y, frontZ]]], off: [1.2, 0, 0] }))
    const m = measured && measured.variant === variant && Number.isFinite(measured.minX) ? measured : null
    const xMin = m ? m.minX : s.feature[0] - 2.2
    const xMax = m ? m.maxX : s.xMax
    out.push(dim([xMin, y, frontZ + 5.2], [xMax, y, frontZ + 5.2], m ? 'Overall width incl. wings and exit · measured from the model' : 'Overall width incl. wings and exit', Z, { off: [0, 0, 0.45] }))
    if (members.length >= 3) out.push(dim([-half - 0.6, y, members[1]], [-half - 0.6, y, members[2]], memberName, X, { off: [-1.0, 0, 0] }))
    out.push({ poly: [[-W2, 0.05, frontZ + 1], [-W2, 0.05, hallZ], [W2, 0.05, hallZ], [W2, 0.05, frontZ + 1]], dashed: true, label: null })
  }

  if (view === 'hero') {
    const z = frontZ + 0.4
    out.push(dim([-(outer + 0.6), 0, z], [-(outer + 0.6), top, z], 'Overall height · max 14′ 0″', X, { strong: true }))
    out.push(dim([-half, top + 0.45, z], [half, top + 0.45, z], A ? 'Front layer width' : 'Ring diameter', Y))
    out.push(dim([outer + 0.6, 0.05, frontZ], [outer + 0.6, 0.05, hallZ], 'Front → hall entrance line', Y, { strong: true, off: [0, 0.3, 0] }))
    out.push({ ...envelopeFront(W2, H, z), label: null })
  }
  return out
}

/** C · gate + enclosed tunnel (revision 4). */
function dimensionSetC(view, d, measured) {
  const s = siteLayout('C', d)
  const c = clearances('C', d)
  const lay = layoutC(d)
  const t = lay.tunnel
  const W2 = d.clearWidth / 2
  const H = d.clearHeight
  const top = c.overallHeight
  const half = lay.portalHalf
  const frontZ = lay.frontZ
  const hallZ = lay.hallZ
  const tOut = t.xo + t.rib.out
  const out = []
  if (view === 'front') {
    const z = frontZ + 0.5
    const xh = -(half + 0.8)
    out.push(dim([xh, 0, z], [xh, top, z], `Overall height · max 14′ 0″ (${dual(SITE.maxHeight)})`, X, { strong: true, ext: [[[-half + 0.6, top, z], [xh - 0.15, top, z]]], off: [-0.1, 0, 0] }))
    out.push(dim([-W2 + 0.4, 0, z], [-W2 + 0.4, H, z], 'Inner clear height · 8′–10′', X, { off: [0.15, 0.2, 0] }))
    out.push(dim([-W2, H - 0.25, z], [W2, H - 0.25, z], 'Clear passage width · configurable, venue opening to verify', Y, { off: [0, -0.3, 0] }))
    out.push({ ...envelopeFront(W2, H, z), label: null })
    out.push(dim([-half, top + 0.55, z], [half, top + 0.55, z], 'Gate width (fascia)', Y, { ext: [[[-half, lay.fasciaBottom, z], [-half, top + 0.67, z]], [[half, lay.fasciaBottom, z], [half, top + 0.67, z]]] }))
    out.push(dim([lay.xi, 0.6, z], [lay.xi + d.towerWidth, 0.6, z], 'Tower wrap', Y, { off: [0, 0.22, 0] }))
  }
  if (view === 'side') {
    const x = half + 0.7
    const zH = frontZ + 1.4
    const hallFace = hallZ + SITE.hallGap
    out.push(dim([x, 0, zH], [x, top, zH], 'Overall height · max 14′ 0″', Z, { strong: true, off: [0, 0, 0.2] }))
    out.push(dim([x, top + 1.25, frontZ], [x, top + 1.25, hallZ], 'Gateway front → hall entrance line · configurable', Y, { strong: true, ext: [[[x, top, frontZ], [x, top + 1.4, frontZ]], [[x, 0, hallZ], [x, top + 1.4, hallZ]]] }))
    out.push(dim([x, top + 0.55, t.z0], [x, top + 0.55, hallFace], 'Gate opening extension (enclosed tunnel) to the hall', Y, { ext: [[[x, t.yr, t.z0], [x, top + 0.68, t.z0]]] }))
    out.push(dim([x, 0.35, hallFace], [x, 0.35, hallZ], `${(SITE.hallGap * 1000).toFixed(0)} mm gap · free-standing, not fixed to the building`, Y, { dp: 2, off: [0, 0.35, -0.9] }))
    if (t.frameZs.length >= 2) out.push(dim([x, 1.7, t.frameZs[1]], [x, 1.7, t.frameZs[2] ?? t.frameZs[1] - t.frameSpacing], 'Tunnel frame spacing', Y, { off: [0, 0.28, 0] }))
    const zLast = t.frameZs[t.frameZs.length - 1] + t.frameSpacing / 2
    out.push(dim([x, 0, zLast], [x, t.yr + t.rib.out, zLast], 'Tunnel outside height', Z, { off: [0, 0, 0] }))
    out.push({ poly: [[x, H, frontZ + 1.0], [x, H, hallZ]], dashed: true, label: `Clear passage ${dual(H)} high`, caption: 'kept free all the way to the hall line', at: [x, H + 0.22, (frontZ + hallZ) / 2 + 2] })
  }
  if (view === 'top') {
    const y = top + 0.4
    out.push(dim([-half, y, frontZ + 1.2], [half, y, frontZ + 1.2], 'Gate width (fascia)', Z, { off: [0, 0, 0.45] }))
    out.push(dim([-tOut, y, (frontZ + hallZ) / 2], [tOut, y, (frontZ + hallZ) / 2], 'Tunnel outside width', Z, { off: [0, 0, 0.45] }))
    out.push(dim([-W2, y, (frontZ + hallZ) / 2 - 2], [W2, y, (frontZ + hallZ) / 2 - 2], 'Clear passage width · configurable', Z, { off: [0, 0, 0.45] }))
    const x = half + 1.0
    out.push(dim([x, y, frontZ], [x, y, hallZ], 'Gateway front → hall entrance line', X, { strong: true, ext: [[[half, y, hallZ], [x + 0.2, y, hallZ]], [[half, y, frontZ], [x + 0.2, y, frontZ]]], off: [1.2, 0, 0] }))
    const m = measured && measured.variant === 'C' && Number.isFinite(measured.minX) ? measured : null
    out.push(dim([m ? m.minX : s.feature[0] - 1.8, y, frontZ + 5.2], [m ? m.maxX : s.xMax, y, frontZ + 5.2], m ? 'Overall width incl. wings and exit · measured from the model' : 'Overall width incl. wings and exit', Z, { off: [0, 0, 0.45] }))
    if (t.frameZs.length >= 3) out.push(dim([-tOut - 0.4, y, t.frameZs[1]], [-tOut - 0.4, y, t.frameZs[2]], 'Tunnel frame spacing', X, { off: [-1.0, 0, 0] }))
    out.push({ poly: [[-W2, 0.05, frontZ + 1], [-W2, 0.05, hallZ], [W2, 0.05, hallZ], [W2, 0.05, frontZ + 1]], dashed: true, label: null })
  }
  if (view === 'hero') {
    const z = frontZ + 0.4
    out.push(dim([-(half + 0.6), 0, z], [-(half + 0.6), top, z], 'Overall height · max 14′ 0″', X, { strong: true }))
    out.push(dim([-half, top + 0.45, z], [half, top + 0.45, z], 'Gate width (fascia)', Y))
    out.push(dim([half + 0.6, 0.05, frontZ], [half + 0.6, 0.05, hallZ], 'Front → hall entrance line', Y, { strong: true, off: [0, 0.3, 0] }))
    out.push({ ...envelopeFront(W2, H, z), label: null })
  }
  return out
}
