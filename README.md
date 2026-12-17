# The Wonderverse: Grand Entrance Design Proposal

**HITEX Kids' Fair 2027** · 5–7 February 2027 · HITEX Exhibition Centre, Hyderabad
**The Portal of Wonder**: *Where Imagination Becomes an Adventure.*

**Live (design-only view):** https://kt150204.github.io/wonderverse-entrance/?design

The public site is locked to the design-only view: any other address on it redirects to this link, and the full interface (texts and presentation) is not included in the public build. The full interface is available locally with `npm run dev`.

This is an interactive 3D architectural presentation of the main entrance gateway, and only the entrance. It includes:

- three design variations, with one recommended
- a parametric 3D model with editable dimensions
- camera presets, a day/night toggle, an exploded view and component sheets

## Revision 5 (client feedback)

The client preferred the original (round 1) designs. Revision 5 brings all three back, keeps the 8–10 ft clear passage from the later rounds, and adds an enclosed tunnel to the hall in each option's own style.

- **Height:** no part of any option is taller than **14 ft (4.27 m)**, including planets, stars, mascots and lighting. At default dimensions A reaches 4.19 m (13′ 9″), and B and C reach 4.20 m (13′ 9″).
- **Clear passage:** the walk-through opening of each option keeps a genuine clear height of **8–10 ft** (default 8′ 6″) across a configurable clear width (A 5.00 m, B 4.40 m, C 5.00 m). Nothing projects into this envelope. The real venue opening width was not supplied, so the width is a design value to confirm on site.
- **Enclosed tunnel to the hall:** the walk-through opening continues, with the same clear opening, up to the hall entrance line. It stops 150 mm short of the façade and is free-standing.
  - A: a vault of arched portal ribs in the spectrum colours, following the innermost frame's outline, with a starfield fabric skin, an LED runway along the crown, and a hall end frame of the same profile.
  - B: a round tunnel of spectrum hoops cut from the ring's own opening, with a starfield fabric skin, five LED orbit rails along the inside, and a magenta hall ring.
  - C: hired box-truss portal frames in spectrum colours, printed fabric walls with glowing portholes, and a solid roof with an LED runway.
  - The distance to the hall is configurable (default 10 m, range 6–24 m) and must be measured on site.
- **Checking lanes are back:** barrier-lined queue lanes with QR scanner pedestals stand in front of each portal, as in round 1.
- **Option B's orbit arcs** are fixed again (no motors), tilted either way behind the ring, and stay clear of the WONDERVERSE logo bridge in the front view.
- **Public site is design-only:** the published site shows only the model, with dots for options A, B, C, arrows for the views, and day/night. Every other address redirects to `…/?design`. Locally (`npm run dev`) the full presentation opens by default; add `?design` or press `T` for the design-only view.
- **Dimensions** are shown on the model in metres and in feet and inches. Press `D` or use **Dims** in the dock. Every value comes from the model geometry. These are design values, not verified construction measurements.

---

## Setup

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5174
npm run build      # public build in dist/: design-only, no texts (relative paths; any static host works)
npm run build:full # build with the full interface (texts, presentation): do not publish
npm run preview    # serve the production build
npm run verify     # design-rule checks (no browser needed)
```

`npm run font` rebuilds the 3D lettering font. It converts Fredoka Bold to `src/assets/fonts/fredoka-700.typeface.json`. The converted file is already included, so you only need this if you change the character set.

## The three variations

| | Variation | Idea |
|---|---|---|
| **A** ★ | **Signature Portal** (recommended) | Layered portal frames telescoping through the palette, a WONDERVERSE crest with a ringed-planet "O", and the innermost frame extended to the hall doors as an enclosed vault of coloured ribs. Planet pylon with COSMO, and a separate exit gate with BOLT |
| B | Cosmic Gateway | A large open ring on launch pads with a logo bridge and two tilted LED orbit arcs, extended to the hall doors as an enclosed round tunnel of hoops and orbit rails. Planet beacon |
| C | Modular Wonder Gate | Hire-truss goalpost, fabric tower wraps, a printed wave fascia with a logo light-box and the event line, relief-standee mascots, and an enclosed modular tunnel to the hall doors |

**Why A is recommended:** it is an experience, not a sign. Children walk through nested coloured thresholds and a vault that leads them to the hall doors. It gets its premium look from composition, using flat CNC profiles, paint and LED neon, with no specialist steel. It also scales down easily: three layers and relief mascots still deliver the same concept. The full reasoning is in *Variations* inside the app.

## Using the viewer

| | |
|---|---|
| Orbit / pan / zoom | drag · right-drag (or two fingers) · wheel |
| Camera presets | `1` front elevation · `2` three-quarter · `3` visitor approach (eye height 1.6 m) · `4` side elevation (with the extension to the hall) · `5` rear (from the hall doors) · `6` top · `7` night · **Details ▴** for four close-ups with callouts (logo & lettering, frame edge & LED, mascot finish, base & ballast) |
| Variation | `A` `B` `C` or the switcher at the top |
| Day / night | `N` |
| Dimensions on the model | `D` or **Dims** (metres and feet-inches, on front, side, three-quarter and top views) |
| Exploded view | `E` (cladding lifts off the truss, layers separate) |
| Material visibility | **Layers** button: structure, cladding, lettering, graphics, lighting, sculpture, flooring, scale figures, venue context |
| Component sheet | click any part: name, material, approximate dimensions, fabrication method, design notes |
| Presentation mode | `P`: twelve guided slides, `←` `→` / space to step, `Esc` to leave |
| Full screen / snapshot | `F` · **Snapshot** saves a PNG of the current view |

The chapter rail opens the presentation sections: Concept, Inspiration, Variations (with the recommendation), Materials, Fabrication, Key features, Dimensions and Assumptions.

## Editable dimensions

Open **Dimensions** in the app, or edit `src/config/dimensions.js`. Every slider rebuilds the geometry, re-measures the quantities and re-runs the live checks: the 14 ft height limit (from the layout and as measured on the 3D model), the 8–10 ft clear height, the clear width, intrusions into the passage, the gap to the hall line, exit width and headroom. Every value is shown in metres and in feet and inches. Edits are saved in the browser's local storage. **Reset** restores the proposal values.

All units are metres. The axes are: x across the entrance, y up, +z towards arriving visitors. The gateway is centred at the origin.

## Assumptions

- No survey of the forecourt was supplied. For every option the hall entrance line is 10 m behind the front of the portal by default (adjustable from 6 to 24 m). The real distance, the venue opening width, and the door, emergency-exit and services positions must be confirmed on site. The surrounding building is a neutral, unbranded stand-in.
- There is no digging or fixing into the paving. Every structure stands on MS base frames with concrete ballast. A structural engineer must check wind loads and ballast.
- All options: maximum height 14 ft (4.27 m), and a clear passage of 8–10 ft high and at least 4.0 m wide (configurable). The exit is at least 2.4 m wide with at least 8 ft headroom.
- Materials follow the brief: aluminium hire truss, MS frames, CNC ply/MDF, printed graphics, acrylic letters and LED strip. There are no animatronics, LED screens, floating or moving parts.
- COSMO, PIXEL, BOLT and BUBBLES are original characters modelled for this proposal.

The full list is in **09 Assumptions** in the app and in `src/config/content.js`.

## Verification

`npm run verify` checks the following for all three options:

- no part above 14 ft, and it names the tallest part
- an inner clear height of 8–10 ft, and the lowest soffit across the full clear width
- that no element intrudes into the clear passage: frames, rings, ribs, hoops, lettering, bases
- that the tunnel carries on the walk-through opening (same opening), is continuous and enclosed, and reaches the hall line within a 150 mm gap
- that A's layers telescope, and that B's orbit arcs are fixed and clear the passage, the tunnel and the logo bridge
- that the checking lanes and QR pedestals are present in the model and the component lists
- that the logo fits its structure
- that the dimension labels are in feet and inches
- that the component sheets are complete
- a sweep of every slider to its minimum and maximum
- that A, B and C are distinct

## Project structure

```
src/
  config/        palette, dimensions & sliders, variations, component sheets, copy
  lib/           pure geometry maths (portalMath, typeMetrics, siteLayout, dimensionSets, units), materials, procedural textures
  three/
    kit/         geometry builders (CNC profiles, truss, lettering) and parts (Part, ArchFrame, LetterRow…)
    variants/    SignaturePortal (A), CosmicGateway (B), ModularGate (C), shared exit/lanes/tunnel skin/floor/lights
    mascots/     COSMO, PIXEL, BOLT, BUBBLES (+ 2.5D relief version for C)
    Scene, CameraRig, views (dimension-aware presets & detail callouts), DimensionOverlay, People, Environment
  ui/            intro, top bar, chapters, view strip, dock, component card, title block, presentation
scripts/         verify.mjs, build-font.mjs
```

All geometry and textures are generated in code. There are no external model or image files.

## Credits

Typefaces: Unbounded, Manrope, JetBrains Mono, Instrument Serif and Fredoka, all under the SIL Open Font License, via Fontsource. Built with React, three.js, React Three Fiber, drei, postprocessing and zustand.

> Conceptual design proposal. Final dimensions, structure, materials and costs are subject to site survey, structural engineering, venue approval and fabricator quotations.
