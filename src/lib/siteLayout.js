/**
 * Where the people-related features of each variation sit on the forecourt (pure).
 * The variation models use the same formulas. People, camera presets and callouts read it.
 * Revision 5: every option has the round-1 checking area again (three entry lanes with QR pedestals in
 * front of the gateway), then the tunnel to the hall; the hall entrance line sits at `hallZ`, set by the
 * configurable gateway → hall distance.
 */
import { layoutFor } from './portalMath.js'

export function siteLayout(variant, d) {
  const lay = layoutFor(variant, d)
  if (variant === 'A') {
    return {
      lanes: true,
      laneWidth: d.clearWidth,
      passWidth: d.clearWidth,
      laneFront: lay.frontZ + 0.9,
      frontZ: lay.frontZ,
      backZ: lay.backZ,
      hallZ: lay.hallZ,
      photo: [lay.pylonX + 2.6, lay.frontZ + 6.6],
      feature: [lay.pylonX, 0], // planet pylon / beacon / COSMO standee
      exitX: lay.exitX,
      exitHalf: lay.exitHalf,
      xMax: lay.boltX + 0.6,
      top: d.overallHeight,
      halfWidth: lay.portalHalf,
    }
  }
  if (variant === 'B') {
    return {
      lanes: true,
      laneWidth: d.clearWidth,
      passWidth: d.clearWidth,
      laneFront: lay.frontZ + 0.9,
      frontZ: lay.frontZ,
      backZ: lay.backZ,
      hallZ: lay.hallZ,
      photo: [lay.beaconX + 2.8, 7.6],
      feature: [lay.beaconX, -0.4],
      exitX: lay.exitX,
      exitHalf: lay.exitHalf,
      xMax: lay.boltX + 0.6,
      top: d.overallHeight,
      halfWidth: lay.portalHalf,
    }
  }
  const cosmoX = -(lay.mascotX + 2.1)
  return {
    lanes: true,
    laneWidth: d.clearWidth,
    passWidth: d.clearWidth,
    laneFront: lay.frontZ + 0.9,
    frontZ: lay.frontZ,
    backZ: lay.backZ,
    hallZ: lay.hallZ,
    photo: [cosmoX + 0.3, lay.reliefZ + 2.6],
    feature: [cosmoX, lay.reliefZ],
    exitX: lay.exitX,
    exitHalf: lay.exitHalf,
    xMax: lay.exitX + lay.exitHalf + 1.8,
    top: d.overallHeight,
    halfWidth: lay.portalHalf,
  }
}
