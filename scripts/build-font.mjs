/**
 * Converts the Fredoka Bold web font (OFL licence, via @fontsource) into a
 * three.js typeface JSON for the dimensional 3D lettering, subset to the characters
 * the signage uses. Run once with `npm run font`; the output is committed.
 * Conversion logic follows three.js TTFLoader (without its CDN import).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const src = path.join(root, 'node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff')
const out = path.join(root, 'src/assets/fonts/fredoka-700.typeface.json')
const CHARS = new Set(" ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'’&!?.,:-–·#@/+")

const buf = fs.readFileSync(src)
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
const round = Math.round
const scale = 100000 / ((font.unitsPerEm || 2048) * 72)
const glyphs = {}
for (const ch of CHARS) {
  const glyph = font.charToGlyph(ch)
  if (!glyph || (glyph.index === 0 && ch !== ' ')) continue
  const token = { ha: round(glyph.advanceWidth * scale), x_min: round((glyph.xMin ?? 0) * scale), x_max: round((glyph.xMax ?? 0) * scale), o: '' }
  for (const c of glyph.path.commands) {
    const type = c.type.toLowerCase() === 'c' ? 'b' : c.type.toLowerCase()
    token.o += type + ' '
    if (c.x !== undefined) token.o += round(c.x * scale) + ' ' + round(c.y * scale) + ' '
    if (c.x1 !== undefined) token.o += round(c.x1 * scale) + ' ' + round(c.y1 * scale) + ' '
    if (c.x2 !== undefined) token.o += round(c.x2 * scale) + ' ' + round(c.y2 * scale) + ' '
  }
  glyphs[ch] = token
}
const json = {
  glyphs,
  familyName: 'Fredoka Bold',
  ascender: round(font.ascender * scale),
  descender: round(font.descender * scale),
  underlinePosition: font.tables.post.underlinePosition,
  underlineThickness: font.tables.post.underlineThickness,
  boundingBox: { xMin: font.tables.head.xMin, xMax: font.tables.head.xMax, yMin: font.tables.head.yMin, yMax: font.tables.head.yMax },
  resolution: 1000,
  original_font_information: { licence: 'SIL Open Font License 1.1', source: '@fontsource/fredoka (Fredoka by Milena Brandão)' },
}
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(json))
console.log(`wrote ${path.relative(root, out)}: ${Object.keys(glyphs).length} glyphs, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`)
