/**
 * Lettering metrics (pure). Shared by the 3D model and scripts/verify.mjs so the logo
 * always fits the structure it is mounted on. Letter heights are CAP heights in metres.
 */
export const CAP = 0.97 // Fredoka Bold cap height as a fraction of the font size

export function textWidth(font, str, capHeight) {
  const size = capHeight / CAP
  return [...str].reduce((w, ch) => w + (font.glyphs[ch]?.ha ?? 0), 0) * (size / font.resolution)
}

const FAIR = "HITEX KIDS' FAIR 2027"

/**
 * A · logo crest (round 1): "W", a ringed-planet "O", then "NDERVERSE", centred on x = 0, with "THE"
 * standing on the crest's top-left corner. The letter height comes from layoutA's crest.
 */
export function logoA(font, d, lay) {
  const unit = (h) => {
    const w = textWidth(font, 'W', h)
    const rest = textWidth(font, 'NDERVERSE', h)
    const planet = h * 1.22
    const gap = h * 0.07
    return { w, rest, planet, gap, total: w + gap + planet + gap + rest }
  }
  const c = lay.crest
  const letter = Math.min(c.logoLetter, c.span / unit(1).total)
  const u = unit(letter)
  const half = u.total / 2 + 0.45 // crest half-width
  return { letter, capped: letter < d.logoLetter - 1e-6, ...u, x0: -u.total / 2, half, theW: textWidth(font, 'THE', c.theCap) }
}

/**
 * A · event line: on the crest under the logo, or (when the crest is too short) split over the
 * fronts of the front layer's two plinths as "HITEX KIDS'" | "FAIR 2027".
 */
export function fairLineA(font, lay, crestHalf) {
  const c = lay.crest
  if (c.fairOnCrest) {
    const letter = Math.min(c.fairCap, (2 * crestHalf - 1.0) / textWidth(font, FAIR, 1))
    return { onCrest: true, letter, width: textWidth(font, FAIR, letter) }
  }
  const parts = ["HITEX KIDS'", 'FAIR 2027']
  const letter = Math.min(c.fairCap, (c.plinthW - 0.16) / textWidth(font, parts[0], 1))
  return { onCrest: false, letter, parts, widths: parts.map((t) => textWidth(font, t, letter)) }
}

/** B · WONDERVERSE and the event line on the logo bridge across the ring (round 1). */
export function logoB(font, d, lay) {
  const br = lay.bridge
  const fair = Math.min(0.13, br.h * 0.17, (2 * br.half - 0.8) / textWidth(font, FAIR, 1))
  const room = br.h - 0.08 - fair - 0.07 - 0.1 // bottom margin, event line, gap, top margin
  const letter = Math.max(0.05, Math.min(d.logoLetter, room, (2 * br.half - 0.5) / textWidth(font, 'WONDERVERSE', 1)))
  return {
    letter,
    capped: letter < d.logoLetter - 1e-6,
    width: textWidth(font, 'WONDERVERSE', letter),
    y: br.bottom + 0.08 + fair + 0.07,
    fair,
    fairW: textWidth(font, FAIR, fair),
    fairY: br.bottom + 0.08,
  }
}

/** C · WONDERVERSE in the fascia light-box, fitted to the box height and the gate width (round 1). */
export function logoC(font, lay) {
  const avail = Math.min(lay.fasciaW * 0.62, 7.2)
  const letter = Math.max(0.12, Math.min(0.62, lay.logoBoxH - 0.36, avail / textWidth(font, 'WONDERVERSE', 1)))
  const w = textWidth(font, 'WONDERVERSE', letter)
  const boxW = w + 0.7
  const boxH = letter + 0.36
  return { letter, w, boxW, boxH, y: lay.logoBottom + boxH / 2 }
}

/** C · event line along the fascia under the logo light-box (round 1). */
export function fairLineC(font, lay) {
  const letter = Math.min(lay.fairCap, (lay.fasciaW * 0.55) / textWidth(font, FAIR, 1))
  return { letter, width: textWidth(font, FAIR, letter), y: lay.fairBase }
}
