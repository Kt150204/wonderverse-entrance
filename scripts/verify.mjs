/**
 * npm run verify — checks the design against its own stated rules.
 * Revision 5 (all three options): the round-1 designs, nothing above 14 ft; inner clear height 8–10 ft;
 * nothing intrudes into the clear passage envelope (approach → hall line); each option's enclosed
 * tunnel carries its gateway opening on to the hall entrance line; the round-1 checking lanes and QR
 * pedestals are in front of the gateway; A, B and C visually distinct; logo fit; component sheets;
 * budget arithmetic (only where the private budget in src/private/ is present: it is never published).
 * Every dimension slider is swept to its min and max.
 */
import fs from 'node:fs'
import { DEFAULT_DIMS, SITE, SLIDERS } from '../src/config/dimensions.js'
import { clearances, quantities, layoutA, layoutB, layoutC, envelopeChecks } from '../src/lib/portalMath.js'
import { componentIds, componentInfo } from '../src/config/components.js'
// the cost estimate is private (src/private/, gitignored): its checks run only where it is present
const budgetUrl = new URL('../src/private/budget.js', import.meta.url)
const B = fs.existsSync(budgetUrl) ? await import(budgetUrl.href) : null
import { VARIANTS, RECOMMENDED } from '../src/config/variants.js'
import { logoA, fairLineA, logoB, logoC, fairLineC } from '../src/lib/typeMetrics.js'
import { dimensionSet } from '../src/lib/dimensionSets.js'
import { siteLayout } from '../src/lib/siteLayout.js'
import { ftIn } from '../src/lib/units.js'

const font = JSON.parse(fs.readFileSync(new URL('../src/assets/fonts/fredoka-700.typeface.json', import.meta.url)))
const src = (p) => fs.readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8')

let fails = 0
const check = (ok, msg) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`)
  if (!ok) fails++
}
const f = (x) => x.toFixed(2)
const fi = (x) => `${f(x)} m (${ftIn(x)})`

function checkDesign(v, d, label = '', quiet = false) {
  const c = clearances(v, d)
  const results = []
  {
    const tallest = [...c.tops].sort((a, b) => b.top - a.top)[0]
    results.push([c.overallHeight <= SITE.maxHeight + 1e-9, `${label}no part above 14 ft: tallest is ${tallest.name} at ${fi(c.overallHeight)} ≤ ${fi(SITE.maxHeight)}`])
    results.push([d.clearHeight >= SITE.minClearHeight - 1e-9 && d.clearHeight <= SITE.maxClearHeight + 1e-9, `${label}inner clear height ${fi(d.clearHeight)} within 8–10 ft`])
    results.push([c.clearHeight >= d.clearHeight - 1e-9, `${label}lowest soffit across the ${f(d.clearWidth)} m passage ${fi(c.clearHeight)} ≥ the clear height`])
    results.push([c.entryWidth >= SITE.minClearWidth, `${label}clear passage width ${fi(c.entryWidth)} ≥ ${SITE.minClearWidth} m (configurable)`])
    for (const e of c.envelope) results.push([e.ok, `${label}no intrusion into the clear passage: ${e.name} (margin ${f(e.margin)} m)`])
    results.push([c.exitWidth >= SITE.minExitWidth, `${label}exit clear width ${fi(c.exitWidth)} ≥ ${SITE.minExitWidth} m`])
    results.push([c.exitHeadroom >= SITE.minExitHeadroom, `${label}exit headroom ${fi(c.exitHeadroom)} ≥ 8 ft`])
    if (v === 'C') {
      const lay = layoutC(d)
      const t = lay.tunnel
      const gap = t.z1 - lay.hallZ
      results.push([gap > 0 && gap <= SITE.hallGap + 1e-6, `${label}extension reaches the hall entrance line: tunnel ends ${(gap * 1000).toFixed(0)} mm short of it, free-standing`])
      const sameOpening = Math.abs(t.xi - lay.xi) < 1e-9 && Math.abs(t.yc - lay.headerY) < 1e-9
      const continuous = Math.abs(t.z0 - lay.backZ) < 1e-9 && Math.abs(t.frameZs[0] + t.rib.d / 2 - t.z0) < 1e-9 && t.frameSpacing <= d.frameSpacing * 1.08 + 1e-9
      const enclosed = t.xo > t.xi && t.yr > t.yc && t.roofZ0 >= t.z0
      results.push([sameOpening && continuous && enclosed, `${label}enclosed tunnel carries the gate opening (${f(2 * t.xi)} × ${f(t.yc)} m inside) from the towers to the hall: walls + roof, ${t.frameZs.length} frames at ${f(t.frameSpacing)} m, ${f(t.length)} m long`])
      const logo = logoC(font, lay)
      results.push([logo.letter >= 0.25 && logo.y + logo.boxH / 2 <= d.overallHeight - 0.05, `${label}WONDERVERSE light-box fits the fascia at ${f(logo.letter)} m letters (box top ${f(logo.y + logo.boxH / 2)} m)`])
      const fair = fairLineC(font, lay)
      results.push([fair.letter >= 0.1 && fair.y + fair.letter <= logo.y - logo.boxH / 2 - 0.05, `${label}event line on the fascia under the light-box at ${f(fair.letter)} m letters`])
      results.push([-(lay.mascotX + 2.1) + 1.2 < -lay.portalHalf - 0.8 && lay.exitX - lay.exitHalf > lay.portalHalf + 0.8, `${label}wings clear of the gate`])
      for (const [ok, msg] of results) if (!quiet || !ok) check(ok, msg)
      return results.every(([ok]) => ok)
    }
    const lay = v === 'A' ? layoutA(d) : layoutB(d)
    const same = (a, b) => Math.abs(a - b) < 1e-6
    if (v === 'A') {
      const vt = lay.vault
      const endBack = lay.end.z - lay.end.thickness / 2
      const gap = endBack - lay.hallZ
      results.push([gap > 0 && gap <= SITE.hallGap + 1e-6, `${label}extension reaches the hall entrance line: hall end frame ${(gap * 1000).toFixed(0)} mm short of it, free-standing`])
      const continuous = same(vt.z0, lay.backZ) && same(vt.z1, lay.end.z + lay.end.thickness / 2) && (vt.ribZs.length === 0 || vt.ribSpacing <= d.ribSpacing * 1.08 + 1e-9)
      const enclosed = vt.skin.innerHalf > lay.rib.innerHalf && vt.skin.innerHalf < lay.rib.outerHalf && vt.profileLength > 0
      results.push([continuous && enclosed, `${label}enclosed arched vault from the innermost layer to the hall frame: ${vt.ribZs.length} ribs at ${f(vt.ribSpacing)} m under a fabric skin, ${f(vt.length)} m long`])
      const inn = lay.inner
      const followsInner = same(lay.rib.innerHalf, inn.innerHalf) && same(lay.rib.innerPeak, inn.innerPeak) && same(lay.end.innerHalf, inn.innerHalf) && same(lay.end.innerPeak, inn.innerPeak) && lay.rib.outerHalf < lay.front.outerHalf - 0.5
      results.push([followsInner, `${label}the innermost layer (opening ${f(2 * inn.innerHalf)} × ${f(inn.innerPeak)} m) is the one carried on to the hall`])
      const L = lay.layers
      const telescoping = L.length >= 3 && L.every((x, k) => k === 0 || (x.innerHalf < L[k - 1].innerHalf && x.innerPeak < L[k - 1].innerPeak && x.z < L[k - 1].z))
      results.push([telescoping, `${label}round-1 telescoping squircle layers: openings ${L.map((x) => f(2 * x.innerHalf)).join(' → ')} m`])
      const logo = logoA(font, d, lay)
      results.push([logo.letter >= 0.18, `${label}WONDERVERSE fits the crest at ${f(logo.letter)} m letters (≥ 0.18 m)${logo.letter < d.logoLetter - 1e-6 ? ` — auto-reduced from ${d.logoLetter} m` : ''}`])
      results.push([lay.crest.planetTop <= lay.crest.top - 0.04 && logo.half <= lay.front.innerHalf, `${label}logo (planet “O” top ${f(lay.crest.planetTop)} m) inside the crest; crest ${f(2 * logo.half)} m wide on the front layer`])
      const fair = fairLineA(font, lay, logo.half)
      results.push([fair.letter >= 0.07, `${label}HITEX KIDS' FAIR 2027 at ${f(fair.letter)} m letters, ${fair.onCrest ? 'on the crest under the logo' : 'on the front plinths (crest too short)'}`])
      results.push([lay.pylonX + 2.0 < -lay.portalHalf - 0.8 && lay.exitX - lay.exitHalf > lay.portalHalf + 0.8, `${label}wings clear of the portal`])
    } else {
      const t = lay.tunnel
      const hr = lay.hallRing
      const gap = hr.z - hr.t / 2 - lay.hallZ
      results.push([gap > 0 && gap <= SITE.hallGap + 1e-6, `${label}extension reaches the hall entrance line: hall ring ${(gap * 1000).toFixed(0)} mm short of it, free-standing`])
      const continuous = same(t.z0, lay.backZ) && same(t.z1, hr.z + hr.t / 2) && (t.hoopZs.length === 0 || t.hoopSpacing <= d.hoopSpacing * 1.08 + 1e-9)
      const enclosed = t.hoop.skinR > t.hoop.innerR && t.hoop.skinR < t.hoop.outerR
      results.push([continuous && enclosed, `${label}enclosed round tunnel from the ring to the hall ring: ${t.hoopZs.length} hoops at ${f(t.hoopSpacing)} m under a fabric skin, ${t.rails.length} LED orbit rails, ${f(t.length)} m long`])
      results.push([same(t.hoop.innerR, lay.Ri) && same(hr.innerR, lay.Ri), `${label}the tunnel carries the ring's own opening (Ø ${f(2 * lay.Ri)} m) on to the hall`])
      results.push([lay.gapAngle >= 100 && lay.gapAngle < 180 && lay.cy > 0.55, `${label}round-1 open ring: Ø ${f(2 * lay.Ro)} m, open sector ${lay.gapAngle.toFixed(0)}° between the launch pads, centre ${f(lay.cy)} m up`])
      const logo = logoB(font, d, lay)
      results.push([logo.letter >= 0.22 && logo.width <= 2 * lay.bridge.half - 0.4 && logo.fair >= 0.08, `${label}WONDERVERSE on the logo bridge at ${f(logo.letter)} m letters (${f(logo.width)} m on a ${f(2 * lay.bridge.half)} m bridge), event line ${f(logo.fair)} m`])
      const o = lay.orbit
      const ell = (lay.bridge.half / o.R) ** 2 + ((lay.bridge.top - lay.cy) / (o.R * Math.cos(o.tilt))) ** 2
      results.push([ell <= 0.95, `${label}orbit arcs rise above the logo bridge as seen from the approach (bridge corners at ${f(ell)} of the arc ellipse): the name stays clear`])
      results.push([lay.beaconX + 1.2 < -lay.portalHalf - 0.8 && lay.exitX - lay.exitHalf > lay.portalHalf + 0.8 && lay.mascotX - 0.8 > o.R + o.r, `${label}wings and mascots clear of the ring, pads and orbit arcs`])
    }
  }
  for (const [ok, msg] of results) if (!quiet || !ok) check(ok, msg)
  return results.every(([ok]) => ok)
}

console.log(`\nRecommended variation: ${RECOMMENDED} — ${VARIANTS.find((x) => x.id === RECOMMENDED).name}`)
const totals = {}
for (const v of ['A', 'B', 'C']) {
  const d = DEFAULT_DIMS[v]
  console.log(`\n=== ${v} · ${VARIANTS.find((x) => x.id === v).name} ===`)
  const c = clearances(v, d)
  console.log(`  overall ≈ W ${fi(c.overallWidth)} × H ${fi(c.overallHeight)} × D ${fi(c.depth)} (front face → hall entrance line)`)
  {
    console.log(`  clear passage ${fi(c.entryWidth)} × ${fi(d.clearHeight)} · gateway ${fi(c.gatewayWidth)} · extension ${fi(c.extensionLength)}`)
    for (const t of c.tops) console.log(`    top of ${t.name.padEnd(32)} ${fi(t.top)}`)
  }
  checkDesign(v, d)

  // round-1 checking area: in the model, the component list and the budget, in front of the gateway
  {
    const file = { A: 'three/variants/SignaturePortal.jsx', B: 'three/variants/CosmicGateway.jsx', C: 'three/variants/ModularGate.jsx' }[v]
    const code = src(file)
    const ids = componentIds(v, d)
    const site = siteLayout(v, d)
    const inModel = /<EntryLanes clearWidth=\{d\.clearWidth\} frontZ=\{lay\.frontZ\}/.test(code) && ids.includes('queue') && ids.includes('scanners')
    const inBudget = !B || (B.BUDGET_LINES[v].some((l) => /barrier/i.test(l.item)) && B.BUDGET_LINES[v].some((l) => /QR/.test(l.item)))
    check(inModel && inBudget && site.lanes && site.laneFront > site.frontZ, `checking area (round 1): 3 entry lanes with QR pedestals in front of the gateway (lanes start ${f(site.laneFront - site.frontZ)} m ahead of it), in the model and component list${B ? ' and budget' : ''}`)
    const people = src('three/People.jsx')
    check(/site\.lanes/.test(people) && /STAFF/.test(people), 'scale figures queue in the lanes (staff at the pedestals), then walk through the tunnel to the hall')
  }

  // dimension annotations come from the model and carry ft-in
  {
    const views = ['front', 'side', 'top', 'hero']
    const sets = views.map((view) => dimensionSet(view, v, d))
    const allLabelled = sets.every((s) => s.length > 0 && s.filter((it) => it.a).every((it) => / m · \d+′ \d+″$/.test(it.label)))
    const side = dimensionSet('side', v, d).find((it) => it.caption?.startsWith('Gateway front → hall'))
    check(allLabelled && side && Math.abs(Math.abs(side.a[2] - side.b[2]) - c.depth) < 1e-9, `dimension strings in ${views.join(', ')} views, all in m and ft-in; side elevation shows front → hall line ${fi(c.depth)}`)
  }

  const ids = componentIds(v, d)
  const missing = ids.filter((id) => {
    const info = componentInfo(id, v, d)
    return !info || !info.name || !info.material || !info.fabrication || !info.dims || !info.notes?.length
  })
  check(missing.length === 0, `component sheet complete for ${ids.length} components${missing.length ? ' — missing: ' + missing.join(', ') : ''}`)

  // slider sweep
  let sweepOk = true
  for (const s of SLIDERS[v]) {
    for (const val of [s.min, s.max]) {
      if (!checkDesign(v, { ...d, [s.key]: val }, `[${s.key}=${val}] `, true)) sweepOk = false
    }
  }
  check(sweepOk, `all ${SLIDERS[v].length} dimension sliders stay within the rules at their min and max`)

  // budget (private: only where src/private/budget.js is present)
  if (B) {
    const lines = B.evaluateLines(v, quantities(v, d))
    const sum = B.summarise(lines)
    for (const cat of sum.byCat) console.log(`  ${cat.name.padEnd(32)} ${B.formatINR(cat.amount).padStart(12)}`)
    console.log(`  ${'Subtotal'.padEnd(32)} ${B.formatINR(sum.subtotal).padStart(12)}`)
    console.log(`  ${`Contingency ${Math.round(B.CONTINGENCY * 100)}%`.padEnd(32)} ${B.formatINR(sum.contingency).padStart(12)}`)
    console.log(`  ${'TOTAL (preliminary)'.padEnd(32)} ${B.formatINR(sum.total).padStart(12)}   (${((sum.total / B.EVENT_BUDGET) * 100).toFixed(1)}% of the event budget, for context)`)
    check(lines.every((l) => l.qty > 0 && l.rate > 0), 'every budget line has a positive quantity and rate')
    check(sum.byCat.reduce((s, x) => s + x.amount, 0) === lines.reduce((s, l) => s + l.amount, 0), 'category totals reconcile with line items')
    check(B.BUDGET_CATEGORIES.every((cat) => lines.some((l) => l.cat === cat.id)), 'all seven required cost categories are covered')
    totals[v] = sum.total
  }
}

// A, B and C must stay visually distinct (the round-1 designs)
{
  const a = layoutA(DEFAULT_DIMS.A)
  const b = layoutB(DEFAULT_DIMS.B)
  const c = layoutC(DEFAULT_DIMS.C)
  const aShape = a.front.outerN >= 5 && a.layers.length >= 3 && a.crest.height > 0.4 && a.vault.ribZs.length > 0
  const bShape = b.gapAngle > 0 && b.orbit.tilt > 0 && b.bridge.h > 0 && b.tunnel.rails.length > 0
  const cShape = c.tunnel.frameZs.length > 0 && c.fasciaH > 1
  check(aShape && bShape && cShape, 'A, B and C stay distinct: A = telescoping squircle layers + logo crest + arched vault; B = open circular ring + tilted orbit arcs + logo bridge + round hoop tunnel; C = truss goalpost + fascia light-box + box tunnel')
}
// B's orbit arcs are fixed (round 1), clear of the passage and the tunnel at every tilt
{
  const code = src('three/variants/CosmicGateway.jsx')
  check(!/useFrame/.test(code) && DEFAULT_DIMS.B.orbitSwing === undefined, 'B orbit arcs are fixed (round 1): no moving parts')
  for (const tilt of [30, 38, 45]) {
    const env = envelopeChecks('B', { ...DEFAULT_DIMS.B, orbitTilt: tilt }).filter((e) => /orbit arc/i.test(e.name))
    check(env.length >= 2 && env.every((e) => e.ok), `B orbit arcs clear the passage and the tunnel at ${tilt}° tilt`)
  }
}
if (B) console.log(`\nCost comparison (preliminary): C ${B.formatINR(totals.C)} · A ${B.formatINR(totals.A)} · B ${B.formatINR(totals.B)}`)
else console.log('\nBudget checks skipped: the private cost estimate (src/private/) is not in this copy.')

console.log(fails ? `\n${fails} check(s) failed.` : '\nAll checks passed.')
process.exit(fails ? 1 : 0)
