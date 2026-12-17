/** Brand palette (from the brief) and the physical finishes they are specified in. */
export const PALETTE = {
  electricBlue: '#286BFF',
  cosmicPurple: '#7545E8',
  sunshineYellow: '#FFD43B',
  coralOrange: '#FF7043',
  neonTeal: '#24D6C5',
  magenta: '#F044A7',
  deepNavy: '#101A42',
  cloudWhite: '#F7F8FC',
}

export const BRAND_SWATCHES = [
  { name: 'Electric Blue', hex: PALETTE.electricBlue },
  { name: 'Cosmic Purple', hex: PALETTE.cosmicPurple },
  { name: 'Sunshine Yellow', hex: PALETTE.sunshineYellow },
  { name: 'Coral Orange', hex: PALETTE.coralOrange },
  { name: 'Neon Teal', hex: PALETTE.neonTeal },
  { name: 'Magenta', hex: PALETTE.magenta },
  { name: 'Deep Navy', hex: PALETTE.deepNavy },
  { name: 'Cloud White', hex: PALETTE.cloudWhite },
]

/**
 * MATERIAL PALETTE — what the colours are actually made of.
 * `kind` links each finish to a material-visibility class in the viewer.
 */
export const FINISHES = [
  { id: 'pu-navy', kind: 'cladding', name: 'Deep Navy PU gloss', hex: PALETTE.deepNavy, finish: 'gloss', spec: '6 mm MDF skin on 18 mm CNC ply ribs · putty, primer, 2-coat PU (60% gloss)', use: 'Front portal layer, plinths, logo backer' },
  { id: 'pu-colour', kind: 'cladding', name: 'Spectrum PU colours', hex: PALETTE.magenta, hex2: PALETTE.cosmicPurple, hex3: PALETTE.electricBlue, finish: 'gloss', spec: 'Same build-up · Magenta, Cosmic Purple, Electric Blue, Neon Teal', use: 'Telescoping inner layers, exit gate, pylon' },
  { id: 'acrylic', kind: 'lettering', name: 'Opal acrylic letter faces', hex: PALETTE.cloudWhite, finish: 'satin', spec: '5 mm opal acrylic face · 100 mm coloured returns · LED modules inside', use: 'WONDERVERSE, HITEX KIDS’ FAIR 2027, ENTRY / EXIT' },
  { id: 'vinyl', kind: 'graphics', name: 'Printed starfield vinyl', hex: '#1d2a66', finish: 'matt', spec: 'Eco-solvent print, matt laminate, wrapped on MDF', use: 'Layer faces, rear “see you again” graphic, barrier skins' },
  { id: 'neon', kind: 'lighting', name: 'LED neon flex', hex: PALETTE.neonTeal, finish: 'glow', spec: '24 V silicone neon flex, IP65, 10 × 18 mm profile, aluminium channel', use: 'Inner edge of every layer, logo backer edge, pylon spine' },
  { id: 'frp', kind: 'sculpture', name: 'FRP-coated sculpture', hex: PALETTE.sunshineYellow, finish: 'gloss', spec: 'Hot-wire / CNC carved EPS, polyurea hard-coat, automotive paint', use: 'Mascots, planets, logo “O” planet' },
  { id: 'metal', kind: 'structure', name: 'Aluminium truss & MS base frames', hex: '#9aa3b2', finish: 'metal', spec: '300 mm box truss (hire) · MS RHS base frames, primed & painted', use: 'Concealed structure, exposed only on the rear service side' },
  { id: 'floor', kind: 'flooring', name: 'Anti-slip printed floor vinyl', hex: '#22306e', finish: 'matt', spec: 'Floor graphic film with R10 anti-slip laminate, flush (< 1 mm)', use: 'Wonder Path approach, photo-spot marker' },
]
