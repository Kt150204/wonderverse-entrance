/** The three design variations and the recommendation. */
export const RECOMMENDED = 'A'

export const VARIANTS = [
  {
    id: 'A',
    code: 'A',
    name: 'Signature Portal',
    kicker: 'Large · immersive · sculptural',
    summary:
      'Layered portal frames that telescope through the spectrum, from a starfield front frame through Magenta, Cosmic Purple and Electric Blue, under a WONDERVERSE crest whose “O” is a ringed planet. The innermost frame carries on to the hall doors as an enclosed vault: coloured arched ribs of the same opening, a starfield fabric skin and an LED runway overhead. Under 14 ft overall, with a clear walk-through passage of 8–10 ft and QR checking lanes in front.',
    strengths: [
      'Strongest walk-through experience: the frames step down one inside the other and the vault keeps the same outline all the way to the hall, so the entire approach becomes part of the portal.',
      'Every curve is cut flat from 8 × 4 ft sheets on a CNC router. It looks sculptural, but needs no bent steel or moulds.',
      'Parametric. The layer count, spacing, rib spacing and size can be cut to budget without redesign.',
    ],
    watch: [
      'At a 10 ft clear height the crest is shorter, so the logo is reduced automatically and the event line moves onto the front plinths.',
      'The vault adds ribs and fabric along the whole distance to the hall: cost scales with that distance, which must be measured on site.',
      'An enclosed fabric vault needs certified flame-retardant skins and a fire-safety sign-off, plus a wind and ballast check by a structural engineer.',
    ],
  },
  {
    id: 'B',
    code: 'B',
    name: 'Cosmic Gateway',
    kicker: 'Futuristic · orbital · illuminated rings',
    summary:
      'A large open circular ring on two launch pads, crossed by a WONDERVERSE logo bridge, with two LED orbit arcs tilted either way behind it like the orbits of an atom. The walk-through opening (clear 8–10 ft) carries on to the hall doors as an enclosed round tunnel: spectrum hoops, a starfield fabric skin, LED orbit rails along the inside and a magenta hall ring. Under 14 ft overall, with QR checking lanes in front.',
    strengths: ['Most iconic silhouette at night: a ring of light, two orbits and a glowing tube to the hall.', 'Lighter, more open front than A; very photogenic from the 3/4 view.'],
    watch: [
      'The ring, orbit arcs and hoops need rolled or segmented steel: a costlier, specialist fabrication.',
      'The logo sits on a bridge inside the ring, so the letters are smaller than in A.',
      'Hoop count scales with the distance to the hall, which must be measured on site; the fabric skin needs flame-retardant certification.',
    ],
  },
  {
    id: 'C',
    code: 'C',
    name: 'Modular Wonder Gate',
    kicker: 'Economical · hired truss · enclosed tunnel',
    summary:
      'A hired aluminium-truss goalpost dressed with a shaped graphic fascia, a WONDERVERSE light-box and fabric-wrapped towers, carried on to the hall doors as an enclosed modular tunnel: spectrum-coloured portal frames, printed cosmic walls, glowing portholes and an LED runway overhead. Under 14 ft overall, with a clear walk-through passage of 8–10 ft and QR checking lanes in front.',
    strengths: ['Lowest cost: almost everything is hired truss or printed fabric, so very little waste.', 'The tunnel turns the walk to the hall into a “spaceship corridor”, fully enclosed and lit.', 'Modular bays: the tunnel length simply follows the measured distance to the hall.'],
    watch: ['The fascia carries both the logo and the event line, so the logo is smaller than in A.', 'An enclosed fabric tunnel needs certified flame-retardant skins and a fire-safety sign-off; its ends stay open.', 'Reads more as a graphic gate than a sculpture from the front.'],
  },
]

export const RECOMMENDATION = {
  variant: 'A',
  title: 'Recommended: A · Signature Portal',
  reasons: [
    'It is an experience rather than a sign: children pass through nested coloured thresholds and a vault that leads them right to the hall doors, so the entrance itself becomes the first “ride” of the fair.',
    'It looks premium through composition rather than spend. Flat CNC profiles, paint and LED neon give a sculptural result with standard workshop skills and no specialist steel.',
    'It keeps the original design and meets the brief: under 14 ft, a clear passage of 8–10 ft, an enclosed extension to the hall, and orderly QR checking lanes in front.',
    'It scales with budget. Dropping to three layers, widening the rib spacing, or using printed relief mascots saves cost without changing the concept.',
  ],
}
