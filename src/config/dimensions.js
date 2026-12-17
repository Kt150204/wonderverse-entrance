/**
 * EDITABLE DIMENSIONS (metres). 1 Three.js unit = 1 m.
 * Axes: x = across the entrance (left/right as seen by an arriving visitor),
 *       y = up, z = towards the arriving visitor (+z is the approach side,
 *       −z is the hall side). The gateway is centred on x = 0, z = 0.
 *
 * No surveyed dimensions of the entrance forecourt or the hall doors were supplied, so every
 * value here is a design assumption. They are deliberately parametric: change them here
 * (or live in the viewer's Dimensions panel) and the model, the quantities in the cost
 * estimate and `npm run verify` all update.
 *
 * Revision 2 (client feedback, Options A and B): 12 ft absolute height limit, an inner clear
 * height of 8–10 ft, an extension to the hall entrance line, no checking area.
 * Revisions 3–4: the extension carried on from the innermost ring; Option C on the same rules.
 * Revision 5 (client feedback): back to the round-1 designs of all three options, now under a 14 ft
 * absolute height limit, each carried on to the hall entrance line as an enclosed tunnel in its own
 * style, with the round-1 checking lanes and QR pedestals in front of the gateway. Clear passage 8–10 ft high.
 */
import { ft } from '../lib/units.js'

export const SITE = {
  facadeZ: -24, // default hall frontage position (each option sets its own from hallDistance)
  facadeWidth: 96,
  facadeHeight: 13,
  glazedBandWidth: 30, // glazed entrance band (stand-in; door positions to be taken from the venue drawing)
  approachLength: 40,

  // Limits (revision 5: 14 ft absolute; revision 2: 8–10 ft clear passage)
  maxHeight: ft(14), // 4.267 m: absolute. Nothing may exceed it: planets, stars, mascots, lighting included.
  minClearHeight: ft(8), // 2.438 m
  maxClearHeight: ft(10), // 3.048 m
  minClearWidth: 4.0, // design floor for the clear passage; the actual width is configurable pending the venue opening survey
  minExitWidth: 2.4,
  minExitHeadroom: ft(8),
  hallGap: 0.15, // the extension stops 150 mm short of the hall entrance line: free-standing, not fixed to the building

}

export const DEFAULT_DIMS = {
  // A — Signature Portal (round 1): telescoping squircle arch layers, logo crest, planet pylon;
  //     the innermost layer carried on to the hall as an arched vault
  A: {
    clearWidth: 5.0, // clear passage envelope width (configurable: venue opening not yet verified)
    clearHeight: ft(8, 6), // clear passage envelope height: 8′ 6″ (allowed 8–10 ft)
    overallHeight: 4.2, // top of "THE" and the crest star (≤ 14 ft)
    layers: 4,
    layerSpacing: 0.9, // centre-to-centre spacing of the layers along the walk
    layerStep: 0.25, // each layer further out grows by this much per side
    band: 0.85, // layer band width
    thickness: 0.36, // layer depth
    logoLetter: 0.6, // WONDERVERSE cap height (auto-reduced to fit the crest)
    towerHeight: 2.6, // planet pylon fin (planet sits on top; whole pylon ≤ 14 ft)
    planetDia: 1.45,
    hallDistance: 10, // front face of the gateway → hall entrance line (assumption: verify on the venue drawing)
    ribSpacing: 1.5, // vault rib spacing
    exitClearWidth: 3.0,
    exitClearHeight: 2.7,
    wingGap: 2.8, // gap between portal and side wings
  },
  // B — Cosmic Gateway (round 1): open ring on launch pads, two tilted orbit arcs, logo bridge;
  //     the ring's opening carried on to the hall as a round tunnel of hoops
  B: {
    clearWidth: 4.4,
    clearHeight: ft(8, 6),
    overallHeight: 4.2, // top of the ring and of the orbit-arc crowns (≤ 14 ft)
    ringBand: 0.4,
    orbitTilt: 38, // ± degrees the two orbit arcs lean forward / back
    bridgeHeight: 0.78, // logo bridge height
    logoLetter: 0.5, // auto-reduced to fit the bridge
    beaconHeight: 2.7,
    planetDia: 1.45,
    hallDistance: 10,
    hoopSpacing: 1.6, // tunnel hoop spacing
    exitClearWidth: 3.0,
    exitClearHeight: 2.7,
    wingGap: 2.8,
  },
  // C — Modular Wonder Gate (round 1): hired truss goalpost, shaped printed fascia with the logo
  //     light-box and event line; carried on to the hall as an enclosed modular tunnel
  C: {
    clearWidth: 5.0,
    clearHeight: ft(8, 6),
    overallHeight: 4.2,
    hallDistance: 10,
    towerWidth: 1.1, // fabric-wrapped tower width (and depth)
    frameSpacing: 2.4, // tunnel portal-frame spacing
    exitClearWidth: 3.0,
    exitClearHeight: 2.7,
    wingGap: 2.6,
  },
}

/** Sliders exposed in the viewer's Dimensions panel. */
export const SLIDERS = {
  A: [
    { key: 'clearWidth', label: 'Clear passage width', min: 4.0, max: 6.0, step: 0.1 },
    { key: 'clearHeight', label: 'Inner clear height (8–10 ft)', min: ft(8), max: ft(9), step: 0.01 },
    { key: 'overallHeight', label: 'Overall height (max 14 ft)', min: 4.1, max: 4.26, step: 0.01 },
    { key: 'hallDistance', label: 'Gateway front → hall entrance line', min: 6, max: 24, step: 0.5 },
    { key: 'layers', label: 'Arch layers', min: 3, max: 5, step: 1, unit: '' },
    { key: 'layerSpacing', label: 'Layer spacing', min: 0.7, max: 1.2, step: 0.05 },
    { key: 'layerStep', label: 'Telescoping step (per side)', min: 0.2, max: 0.35, step: 0.05 },
    { key: 'band', label: 'Layer band width', min: 0.7, max: 1.1, step: 0.05 },
    { key: 'ribSpacing', label: 'Vault rib spacing', min: 1.2, max: 2.4, step: 0.1 },
    { key: 'logoLetter', label: 'Logo letter height', min: 0.3, max: 0.6, step: 0.01 },
    { key: 'towerHeight', label: 'Planet pylon height', min: 2.0, max: 2.65, step: 0.05 },
  ],
  B: [
    { key: 'clearWidth', label: 'Clear passage width', min: 4.0, max: 4.8, step: 0.1 },
    { key: 'clearHeight', label: 'Inner clear height (8–10 ft)', min: ft(8), max: 2.8, step: 0.01 },
    { key: 'overallHeight', label: 'Overall height (max 14 ft)', min: 4.05, max: 4.26, step: 0.01 },
    { key: 'hallDistance', label: 'Gateway front → hall entrance line', min: 6, max: 24, step: 0.5 },
    { key: 'ringBand', label: 'Ring band width', min: 0.36, max: 0.5, step: 0.01 },
    { key: 'orbitTilt', label: 'Orbit arc tilt (°)', min: 30, max: 45, step: 1, unit: '°' },
    { key: 'bridgeHeight', label: 'Logo bridge height', min: 0.6, max: 0.9, step: 0.01 },
    { key: 'hoopSpacing', label: 'Tunnel hoop spacing', min: 1.2, max: 2.4, step: 0.1 },
    { key: 'beaconHeight', label: 'Planet beacon height', min: 2.2, max: 2.75, step: 0.05 },
  ],
  C: [
    { key: 'clearWidth', label: 'Clear passage width', min: 4.0, max: 6.5, step: 0.1 },
    { key: 'clearHeight', label: 'Inner clear height (8–10 ft)', min: ft(8), max: 2.85, step: 0.01 },
    { key: 'overallHeight', label: 'Overall height (max 14 ft)', min: 3.9, max: 4.26, step: 0.01 },
    { key: 'hallDistance', label: 'Gateway front → hall entrance line', min: 6, max: 24, step: 0.5 },
    { key: 'towerWidth', label: 'Tower wrap width', min: 0.9, max: 1.4, step: 0.05 },
    { key: 'frameSpacing', label: 'Tunnel frame spacing', min: 1.8, max: 3.0, step: 0.1 },
  ],
}
