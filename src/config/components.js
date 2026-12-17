/**
 * COMPONENT SHEET — what the viewer shows when a component is clicked.
 * `dims(d, lay)` returns approximate dimensions from the live (editable) dimensions.
 * `kind` is the material-visibility class the component mainly belongs to.
 */
import { layoutFor, MASCOT_H, PLINTH_TOP } from '../lib/portalMath.js'
import { ftIn } from '../lib/units.js'

const m = (v) => (Math.round(v * 100) / 100).toFixed(v < 10 ? 2 : 1).replace(/\.?0+$/, '')
/** metres and feet-inches: 3.6 → "3.6 m (11′ 10″)" */
const M = (v) => `${m(v)} m (${ftIn(v)})`
const LAYER_COLOURS = ['Deep Navy', 'Magenta', 'Cosmic Purple', 'Electric Blue', 'Neon Teal']
const LAYER_LED = ['Sunshine Yellow', 'Cloud White', 'Neon Teal', 'Magenta', 'Sunshine Yellow']

const SHARED = {
  exit: {
    name: 'Exit Gate',
    kind: 'cladding',
    material: 'Neon Teal and Deep Navy PU paint on CNC ply/MDF, opal acrylic EXIT letters, LED neon edge.',
    fabrication: 'Two CNC-cut arch frames on hired truss legs, bolted to MS base frames with concrete ballast. Built in three pieces per frame (two jambs and a crown) for transport.',
    notes: [
      'A separate exit keeps outgoing families out of the entry flow: the flows never cross.',
      'Same language as the portal, smaller and lower (under 14 ft), so it reads as part of one family.',
      'The clear width suits two-way buggy and wheelchair passage. It also works as a back-up entry lane at peak times.',
    ],
    dims: (d, lay) => `Clear ${M(d.exitClearWidth)} × ${M(d.exitClearHeight)} · overall W ${M(2 * lay.exitHalf)} × H ${M(lay.exit ? lay.exit[0].outerPeak : lay.exitTop)}`,
  },
  cosmo: {
    name: 'COSMO — the space explorer',
    kind: 'sculpture',
    material: 'Hard-coated EPS sculpture: polyurea coat, automotive gloss paint, emissive acrylic visor eyes.',
    fabrication: 'CNC hot-wire carved EPS blocks, glued and hand-finished, on an internal MS armature bolted through the plinth into the ballast frame.',
    notes: ['The hero photo character, waving visitors in at child eye-level.', 'Original character: a rounded astronaut with a star antenna, Wonderverse chest badge and backpack.', 'The plinth keeps the sculpture at hugging height while protecting its base from knocks.'],
    dims: () => `H ≈ ${M(MASCOT_H.cosmo)} on a ${M(0.35)} plinth · top ${M(0.35 + MASCOT_H.cosmo)} · base Ø ${M(1.4)}`,
  },
  pixel: {
    name: 'PIXEL — the creative inventor',
    kind: 'sculpture',
    material: 'Hard-coated EPS sculpture; printed screen-face panel; glass-effect acrylic bulb with LED.',
    fabrication: 'Carved EPS on an MS armature, fixed to its plinth beside the front portal.',
    notes: ['A screen face with pixel eyes, a light-bulb “idea” on top and a giant pencil.', 'Stands beside the portal, outside the clear passage.'],
    dims: (d, lay, v) => `H ≈ ${M(MASCOT_H.pixel)} · top ${M((v === 'B' ? PLINTH_TOP : 0.45) + MASCOT_H.pixel)} including plinth`,
  },
  bolt: {
    name: 'BOLT — the adventure character',
    kind: 'sculpture',
    material: 'Hard-coated EPS sculpture with gloss automotive paint; acrylic lightning crest.',
    fabrication: 'Carved EPS on an MS armature, through-bolted to his round plinth beside the exit gate.',
    notes: ['Energetic pose pointing visitors to the exit: “See you again, explorer!”.', 'Revision 2: moved off the exit crown onto a ground plinth, so nothing sits on top of any frame.', 'The lightning crest is a flat CNC acrylic piece: no extra mould needed.'],
    dims: () => `H ≈ ${M(MASCOT_H.bolt)} on a ${M(0.3)} plinth · top ${M(0.3 + MASCOT_H.bolt)}`,
  },
  bubbles: {
    name: 'BUBBLES — the storyteller',
    kind: 'sculpture',
    material: 'Hard-coated EPS sculpture, pastel gloss paint; printed acrylic book pages; clear acrylic bubbles on rods.',
    fabrication: 'Carved EPS on an MS armature, seated on a carved cloud plinth fixed to its plinth beside the front portal.',
    notes: ['An open storybook with three bubbles rising from it: “Every visit is a new story”.', 'The bubbles are real clear-acrylic spheres on rods; nothing floats unsupported.'],
    dims: (d, lay, v) => `H ≈ ${M(MASCOT_H.bubbles)} including the cloud seat · top ${M((v === 'B' ? PLINTH_TOP : 0.42) + MASCOT_H.bubbles)}`,
  },
  floor: {
    name: 'Wonder Path floor graphic',
    kind: 'flooring',
    material: 'Printed floor-graphic film with R10 anti-slip laminate on the existing paving.',
    fabrication: 'Printed in 1.37 m rolls, laid flush the night before opening; removable without residue.',
    notes: ['A starfield path with orbit lines that pulls the eye from 40 m out, along the entry lanes, through the gateway and the tunnel, to the hall doors.', 'Flush (< 1 mm): no trip edge, no ramp needed. Fully step-free for wheelchairs and buggies.'],
    dims: (d, lay, v) => `≈ ${M(d.clearWidth + (v === 'A' ? 1 : 0.6))} × ${M(d.hallDistance + 12)}, approach to hall line`,
  },
  lights: {
    name: 'Architectural lighting',
    kind: 'lighting',
    material: 'RGBW LED wash floods (IP65, hire) and LED neon flex on every frame edge.',
    fabrication: 'Floods on weighted ground stands; neon set in aluminium channels routed into the cladding. 24 V drivers in the plinths.',
    notes: ['Day: the neon reads as coloured edge lines. Night: the portal glows layer by layer.', 'Every flood stands outside the clear passage; nothing is mounted above the 14 ft line.', 'All low-voltage at the structure; a single 32 A supply to a gateway distribution board (to be confirmed with the venue).'],
    dims: () => '8 wash floods · neon edge runs per the lighting schedule',
  },
  photospot: {
    name: 'Photo spot',
    kind: 'flooring',
    material: 'Printed floor marker on anti-slip film.',
    fabrication: 'Floor graphic, part of the Wonder Path print run.',
    notes: ['Marks the point where a phone camera fits COSMO and the WONDERVERSE crown in one frame.', 'Set off the walking line, so photos never block the flow.'],
    dims: () => `Ø ${M(2.2)} marker`,
  },
}

const CHECKING = {
  queue: {
    name: 'Entry queue lanes',
    kind: 'graphics',
    material: 'Hired steel barrier frames with printed PVC skins; rounded post caps.',
    fabrication: 'Standard event barriers with clip-on printed skins: re-skinnable for future events.',
    notes: [
      'Round 1 checking area, restored in revision 5: three lanes on the approach, in front of the gateway. The right-hand lane is the accessible / buggy lane.',
      'The lanes are as wide as the clear passage, so checked-in families walk straight on through the gateway and the tunnel to the hall.',
      'Barrier skins carry the date and “Get your QR ready” messaging.',
    ],
    dims: (d) => `${M(1.05)} high panels · 3 lanes of ${M(d.clearWidth / 3)} · ≈ ${M(9)} long`,
  },
  scanners: {
    name: 'QR scan pedestals',
    kind: 'graphics',
    material: 'Powder-coated MS pedestals with printed acrylic heads (hire).',
    fabrication: 'Freestanding, weighted bases; power via the gateway distribution board.',
    notes: ['One pedestal at the gateway end of each lane, with a staff position beside it.', 'Outside the gateway and the tunnel, so the passage to the hall stays clear once a family is checked in.'],
    dims: () => `${M(0.45)} × ${M(0.35)} × ${M(1.15)} each`,
  },
}

const A_PARTS = {
  crown: {
    name: 'WONDERVERSE logo crest',
    kind: 'lettering',
    material: 'Deep Navy PU crest with Magenta returns and a magenta LED outline; letters with CNC ply bodies, 5 mm opal acrylic faces and coloured PU returns; ringed-planet “O” in FRP; “THE” in yellow opal acrylic standing on the crest; HITEX KIDS’ FAIR 2027 in acrylic letters under the logo.',
    fabrication: 'CNC ply crest on a steel sub-frame, bolted through the front layer’s crown into its truss. Letters are stud-mounted with LED modules inside to light the faces at night.',
    notes: [
      'Round 1 crest, kept under 14 ft: its underside follows the front layer’s opening, so it sits on the crown band instead of above it.',
      'The “O” is a ringed planet, so the logo is also the main symbol of the gateway.',
      'If the clear height is set so high that the crest is too short for both lines, the event line moves automatically to the fronts of the front plinths.',
    ],
    dims: (d, lay) => `Crest ≈ ${M(lay.crest.top - lay.crest.bottom)} high at the centre · letters ${M(lay.crest.logoLetter)} high · planet “O” Ø ${M(lay.crest.logoLetter * 1.22)} · “THE” and star to ${M(lay.crest.top + lay.crest.theCap)}`,
  },
  pylon: {
    name: 'Planet pylon',
    kind: 'cladding',
    material: 'Cosmic Purple PU on CNC ply/MDF with star cut-outs; FRP planet with printed band graphic; acrylic ring; FRP moon on a steel arm.',
    fabrication: 'Tapered fin built around a hired truss mast on an MS base frame with ballast. The planet is two FRP half-shells on a steel spigot.',
    notes: ['Round 1 pylon, scaled so the planet on top stays under 14 ft.', 'Backdrop for the COSMO photo spot.'],
    dims: (d) => `Fin ${M(d.towerHeight)} + planet Ø ${M(d.planetDia)} · top ${M(d.towerHeight + 0.12 + d.planetDia)}`,
  },
  photowall: {
    name: 'Orbit wall & event dates',
    kind: 'cladding',
    material: 'Electric Blue PU on MDF with star perforations; printed date panel.',
    fabrication: 'Curved wall built from flexi-ply on CNC ply ribs, ballast-weighted.',
    notes: ['Carries the event information: 5–7 February 2027 · HITEX Exhibition Centre, Hyderabad.', 'Gives COSMO a clean backdrop for photos.'],
    dims: () => `H ${M(1.6)} · ≈ ${M(5.5)} developed length`,
  },
  vault: {
    name: 'Arched vault to the hall (innermost layer extension)',
    kind: 'graphics',
    material: 'Slim CNC ply ribs in the innermost layer’s opening, spectrum-colour PU faces with Deep Navy returns and LED neon on the inner edge; FR-rated printed stretch fabric skin on the ribs: the cosmic print outside, a starry sky inside; a yellow LED runway along the crown.',
    fabrication: 'Each rib is a CNC-cut ply frame on an aluminium box sub-frame, standing on two ballasted base plates. The fabric is laced to the ribs bay by bay and tensioned to the floor rails.',
    notes: [
      'Carries the innermost layer on to the hall entrance line with exactly its opening, so the passage keeps the same clear width and height all the way.',
      'Enclosed sides and roof, open at both ends. The fabric must be certified flame-retardant; the rib LEDs double as the emergency light line.',
      'Stops 150 mm short of the hall entrance line: free-standing, not fixed to the building, doors and infrastructure untouched (door positions to verify on the venue drawing).',
    ],
    dims: (d, lay) => `${lay.vault.ribZs.length} ribs at ${M(lay.vault.ribSpacing || 0)} · outside ${M(2 * lay.rib.outerHalf)} × ${M(lay.rib.outerPeak)} · clear ${M(2 * lay.rib.innerHalf)} × ${M(lay.rib.innerPeak)} at the crown · length ${M(lay.vault.length)}`,
  },
  hallframe: {
    name: 'Hall end frame',
    kind: 'cladding',
    material: 'Magenta PU on CNC ply/MDF with Deep Navy returns and yellow LED neon; printed “See you again, explorer!” on the hall-side face.',
    fabrication: 'Same construction as the portal layers: truss legs inside, plinths with base frames and ballast.',
    notes: ['The frame that closes the vault at the hall entrance line, in the innermost layer’s profile.', 'Its opening is the innermost layer’s opening, wider and taller than the clear passage, so the doors behind it stay fully usable.'],
    dims: (d, lay) => `${M(2 * lay.end.outerHalf)} × ${M(lay.end.outerPeak)} · opening ${M(2 * lay.end.innerHalf)} × ${M(lay.end.innerPeak)} · ${M(0.15)} from the hall line`,
  },
}

function portalLayerInfo(i, d, variant) {
  const lay = layoutFor(variant, d)
  const L = lay.layers[i]
  return {
    name: i === 0 ? 'Front layer — Deep Navy, starfield' : `Arch layer ${i + 1} — ${LAYER_COLOURS[i] ?? 'Neon Teal'}`,
    kind: 'cladding',
    material: `${LAYER_COLOURS[i] ?? 'Neon Teal'} 2-coat PU (60% gloss) over 6 mm MDF skins on 18 mm CNC ply ribs. ${LAYER_LED[i] ?? 'Teal'} LED neon flex on the ${i === 0 ? 'outer' : 'inner'} edge.${i === 0 ? ' Printed starfield vinyl on the face.' : ''}`,
    fabrication:
      'Hired 300 mm aluminium box truss legs and a crown header form the structure. CNC ply rib profiles are screwed to the truss and skinned with 6 mm MDF (flexi-ply on the curves). Each layer ships in three pieces (two jambs and the crown) and is bolted to MS base frames ballasted with concrete blocks inside the plinths.',
    notes: [
      i === 0 ? 'Front layer: the squarer, façade-like frame that carries the logo crest (round 1).' : `Steps in by ${m(d.layerStep)} m per side, so the squircle arches telescope towards the hall.`,
      i === lay.layers.length - 1 ? 'Innermost layer: it governs the clear opening and headroom, and its opening continues on to the hall as the vault.' : 'The band visible inside the layer in front reads as a coloured ring.',
      'Everything under the 14 ft limit; the clear passage is kept free of every frame.',
    ],
    dims: `Outer ${M(2 * L.outerHalf)} × ${M(L.outerPeak)} · opening ${M(2 * L.innerHalf)} × ${M(L.innerPeak)} · depth ${M(L.thickness)}`,
  }
}

const B_PARTS = {
  ring: {
    name: 'Open orbital ring',
    kind: 'cladding',
    material: 'Deep Navy PU ring face with Electric Blue returns; LED neon on both edges; two stars on the face.',
    fabrication: 'Rolled-steel spine in segments, flanged and bolted, clad in flexi-ply on CNC ribs and painted. Stands on the two launch-pad plinths.',
    notes: ['Round 1 ring, sized so its top is at the 14 ft line: open at the bottom between the launch pads.', 'Its inner circle contains the whole clear passage envelope (8–10 ft high).'],
    dims: (d, lay) => `Ø ${M(2 * lay.Ro)} · band ${M(lay.band)} · open sector ${Math.round(lay.gapAngle)}° · top ${M(lay.cy + lay.Ro)} · depth ${M(lay.ringT)}`,
  },
  orbits: {
    name: 'Orbit arcs',
    kind: 'lighting',
    material: 'Ø 150 mm rolled aluminium tube with an addressable pixel-LED strip under a frosted polycarbonate sleeve; steel pivot brackets and crown struts.',
    fabrication: 'Two half-circle arcs, one leaning forward and one back, pinned to brackets at the ring’s sides and tied back to the ring’s crown by a strut each: a fixed gyroscope, no moving parts.',
    notes: [
      'Round 1 arcs. From the approach they rise above the logo bridge, so they frame the name and never cross it.',
      'Their crowns reach the same height as the ring (14 ft limit); the rear arc passes over the tunnel without touching it.',
    ],
    dims: (d, lay) => `Radius ${M(lay.orbit.R)} · tilt ±${d.orbitTilt}° · reach ${M(lay.orbit.reach)} in front of and behind the ring · top ${M(lay.orbit.crownY + lay.orbit.r)}`,
  },
  logobridge: {
    name: 'Logo bridge',
    kind: 'lettering',
    material: 'Deep Navy PU bridge with WONDERVERSE in opal-faced letters with spectrum returns and HITEX KIDS’ FAIR 2027 in yellow acrylic letters; yellow LED under-edge.',
    fabrication: 'CNC ply box on a steel frame, bolted to the ring’s front face at both ends. Letters stud-mounted, LED-lit from inside.',
    notes: ['Round 1 bridge across the ring, lifted above the clear passage (its underside is at least 80 mm above the clear height).', 'Sits below the orbit arcs as seen from the approach.'],
    dims: (d, lay) => `${M(2 * lay.bridge.half)} × ${M(lay.bridge.h)} · underside ${M(lay.bridge.bottom)}`,
  },
  launchpads: {
    name: 'Launch-pad plinths',
    kind: 'cladding',
    material: 'Deep Navy PU with Sunshine Yellow chevrons on the fronts and a teal LED edge.',
    fabrication: 'MDF boxes over the MS base frames and ballast that carry the ring.',
    notes: ['Each plinth hides the ballast blocks for one ring foot; they stand outside the clear passage.'],
    dims: (d, lay) => `${M(lay.pads.w)} × ${M(lay.pads.d)} × ${M(lay.pads.h)} each`,
  },
  tunnel: {
    name: 'Round tunnel to the hall (ring extension)',
    kind: 'graphics',
    material: 'Hoops in the ring’s own opening, spectrum-colour PU on CNC ply with LED neon on the inner edge; FR-rated printed stretch fabric just outside them: the cosmic print outside, a starry sky inside; five LED orbit rails along the inside; a Magenta hall ring with a yellow LED edge.',
    fabrication: 'Each hoop is two CNC ply halves on a rolled-steel core, bolted at the crown and standing on two ballasted foot plates. The fabric is laced to the hoops bay by bay; the rails clip into saddles on every hoop.',
    notes: [
      'Carries the ring’s opening on to the hall entrance line with the same clear width and height.',
      'Enclosed, open at both ends. The fabric must be certified flame-retardant; the hoop LEDs double as the emergency light line.',
      'Stops 150 mm short of the hall entrance line: free-standing, not fixed to the building (door positions to verify on the venue drawing).',
    ],
    dims: (d, lay) => `${lay.tunnel.hoopZs.length} hoops at ${M(lay.tunnel.hoopSpacing || 0)} · clear Ø ${M(2 * lay.tunnel.hoop.innerR)} (${M(2 * lay.tunnel.floorHalf)} at the floor) · top ${M(lay.cy + lay.hallRing.outerR)} · length ${M(lay.tunnel.length)}`,
  },
  beacon: {
    name: 'Planet beacon',
    kind: 'sculpture',
    material: 'FRP planet on a tapered CNC-ply column; acrylic ring; LED rings.',
    fabrication: 'Column around a truss mast on a ballasted base; planet shells on a spigot.',
    notes: ['Round 1 beacon, scaled so the planet stays under 14 ft.', 'Backdrop for the COSMO photo spot.'],
    dims: (d) => `Column ${M(d.beaconHeight)} · planet Ø ${M(d.planetDia)} · top ${M(d.beaconHeight + d.planetDia - 0.05)}`,
  },
}

const C_PARTS = {
  goalpost: {
    name: 'Truss goalpost',
    kind: 'structure',
    material: '300 mm aluminium box truss (hire) with base plates and ballast.',
    fabrication: 'Standard hire truss: two towers and a header, assembled on the ground and lifted with a stacker. The header sits just above the clear passage; the fascia above it carries the gate to the 14 ft line.',
    notes: ['No fabrication; returned after the event.', 'The header truss underside is the top of the clear passage at the gate.'],
    dims: (d, lay) => `Clear ${M(d.clearWidth)} between the tower wraps (+ ${M(0.1)} each side) · header underside ${M(lay.headerY)}`,
  },
  fascia: {
    name: 'Shaped graphic fascia, logo light-box & event line',
    kind: 'graphics',
    material: 'Printed 5 mm sunboard on a light timber frame, with a CNC-cut wave top edge; WONDERVERSE in an LED-lit acrylic light-box with a planet and a star; HITEX KIDS’ FAIR 2027 in acrylic letters under the box.',
    fabrication: 'Panels clamped to the header truss on stand-off brackets. The print carries the starfield and planets; the logo is dimensional.',
    notes: ['Round 1 fascia: the top edge is level over the logo box and eases down into gentle waves towards the ends.', 'At taller clear heights the fascia is shorter, and the logo shrinks automatically to fit.'],
    dims: (d, lay) => `≈ ${M(lay.fasciaW)} × ${M(lay.fasciaH)} · top ${M(lay.top)}`,
  },
  towers: {
    name: 'Fabric tower wraps',
    kind: 'graphics',
    material: 'Dye-sublimated stretch fabric (lycra) sleeves on the truss towers.',
    fabrication: 'Zip-on sleeves with top and bottom frames: reusable for future events.',
    notes: ['Hide the truss legs from the approach and carry planet graphics.'],
    dims: (d, lay) => `${M(d.towerWidth)} × ${M(d.towerWidth)} × ${M(lay.towerTop)}`,
  },
  tunnel: {
    name: 'Enclosed tunnel to the hall',
    kind: 'graphics',
    material: 'Hired 290 mm box-truss portal frames, wrapped in FR-rated printed stretch fabric: cosmic print outside, starfield inside, starfield soffit under a solid roof deck. Portal frame covers in spectrum colours with LED neon on the inner edge; frosted acrylic portholes.',
    fabrication: 'Modular bays at the frame spacing, bolted together on the ground, with ballast boxes inside the wall build-up. Free-standing: it stops 150 mm short of the hall line and is not fixed to the building.',
    notes: [
      'The gate opening carried on, with the same clear width and height, from behind the towers to the hall entrance line. Nothing projects into the clear passage.',
      'Enclosed sides and roof, open at both ends: daylight and air come in through the ends and the portholes. The fabric must be certified flame-retardant; emergency lighting comes from the frame LEDs.',
      'A yellow LED runway along the ceiling leads the eye to the hall doors.',
    ],
    dims: (d, lay) => `${M(lay.tunnel.length)} long · inside ${M(2 * lay.tunnel.xi)} × ${M(lay.tunnel.yc)} · outside ${M(2 * (lay.tunnel.xo + lay.tunnel.rib.out))} × ${M(lay.tunnel.yr + lay.tunnel.rib.out)} · ${lay.tunnel.frameZs.length} frames at ${M(lay.tunnel.frameSpacing)}`,
  },
}

export function componentInfo(id, variant, d) {
  const lay = layoutFor(variant, d)
  if (id.startsWith('portal-')) return portalLayerInfo(Number(id.split('-')[1]), d, variant)
  const src = SHARED[id] || CHECKING[id] || (variant === 'A' ? A_PARTS : variant === 'B' ? B_PARTS : C_PARTS)[id]
  if (!src) return null
  const info = { ...src, dims: typeof src.dims === 'function' ? src.dims(d, lay, variant) : src.dims }
  if (['cosmo', 'pixel', 'bolt', 'bubbles'].includes(id)) {
    if (variant === 'C') {
      info.material = 'Printed 2.5D relief cut-out: three layers of CNC-cut 12 mm PVC foam board, UV-printed and laminated.'
      info.fabrication = 'Stacked, glued relief layers on a hinged easel back with a weighted base. Very light and reusable as standees at other events.'
      info.notes = ['Value-engineered version of the sculpture: the same character silhouette at about a quarter of the cost.', ...info.notes.slice(1)]
    } else if (variant === 'B' && id !== 'cosmo' && id !== 'bolt') {
      info.fabrication = info.fabrication.replace(/fixed to its plinth beside the front portal/, 'fixed to its own round plinth beside the ring')
    }
  }
  return info
}

/** Ordered component list per variant (for the component index and verify). */
export function componentIds(variant, d) {
  // revision 5: the round-1 checking area (queue lanes, QR pedestals) is back in every option
  const common = ['exit', 'cosmo', 'pixel', 'bolt', 'bubbles', 'queue', 'scanners', 'floor', 'photospot', 'lights']
  if (variant === 'A') return [...Array.from({ length: d.layers }, (_, i) => `portal-${i}`), 'crown', 'vault', 'hallframe', 'pylon', 'photowall', ...common]
  if (variant === 'B') return ['ring', 'orbits', 'logobridge', 'launchpads', 'tunnel', 'beacon', ...common]
  return ['goalpost', 'fascia', 'towers', 'tunnel', ...common]
}
