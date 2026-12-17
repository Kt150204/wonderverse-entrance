/**
 * TEXTURES — every print, paving and panel texture is drawn procedurally on canvas
 * (no image assets), cached, and created only after web fonts are ready.
 */
import * as THREE from 'three'
import { PALETTE as P } from '../config/palette'

const cache = new Map()
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

export function rng(seed = 1) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function tex(c, { repeat = [1, 1], srgb = true, aniso = 8, wrap = true } = {}) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = aniso
  if (wrap) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  t.needsUpdate = true
  return t
}

const DISPLAY = '"Fredoka", "Unbounded", system-ui, sans-serif'
const SANS = '"Manrope", system-ui, sans-serif'

function star4(g, x, y, r, color) {
  g.fillStyle = color
  g.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2
    const rr = i % 2 ? r * 0.22 : r
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
  }
  g.closePath()
  g.fill()
}

export function star5(g, x, y, r, color, rot = -Math.PI / 2) {
  g.fillStyle = color
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = rot + (i / 10) * Math.PI * 2
    const rr = i % 2 ? r * 0.45 : r
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
  }
  g.closePath()
  g.fill()
}

/* ---------------------------------------------------------------- venue context */

/** Concrete paver forecourt, 4.8 m tile. */
export const pavingTexture = () =>
  memo('paving', () => {
    const [c, g] = canvas(1024, 1024)
    const r = rng(7)
    g.fillStyle = '#b9b5ad'
    g.fillRect(0, 0, 1024, 1024)
    const pw = 1024 / 8 // 0.6 m
    const ph = 1024 / 16 // 0.3 m
    for (let row = 0; row < 16; row++) {
      for (let col = -1; col < 9; col++) {
        const x = col * pw + (row % 2 ? pw / 2 : 0)
        const v = 178 + r() * 22
        g.fillStyle = `rgb(${v},${v - 3},${v - 9})`
        g.fillRect(x + 1.5, row * ph + 1.5, pw - 3, ph - 3)
        for (let k = 0; k < 60; k++) {
          const s = r() * 30 - 15
          g.fillStyle = `rgba(${v + s},${v + s - 3},${v + s - 9},0.5)`
          g.fillRect(x + r() * pw, row * ph + r() * ph, 2, 2)
        }
      }
    }
    return tex(c, { repeat: [1, 1] })
  })

/** Metal-panel hall façade, 6 m × 6 m tile. */
export const facadeTexture = () =>
  memo('facade', () => {
    const [c, g] = canvas(512, 512)
    g.fillStyle = '#c9ccd2'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++) {
      const x = (i * 512) / 8
      const grd = g.createLinearGradient(x, 0, x + 64, 0)
      grd.addColorStop(0, '#c3c6cd')
      grd.addColorStop(0.5, '#ced1d7')
      grd.addColorStop(1, '#c1c4cb')
      g.fillStyle = grd
      g.fillRect(x, 0, 64, 512)
      g.fillStyle = 'rgba(70,75,90,0.35)'
      g.fillRect(x, 0, 2, 512)
    }
    g.fillStyle = 'rgba(70,75,90,0.3)'
    for (let j = 0; j < 4; j++) g.fillRect(0, (j * 512) / 4, 512, 2)
    return tex(c)
  })

/** Curtain-wall glazing, 1.5 m mullions. */
export const glazingTexture = () =>
  memo('glazing', () => {
    const [c, g] = canvas(256, 512)
    const grd = g.createLinearGradient(0, 0, 0, 512)
    grd.addColorStop(0, '#5d7395')
    grd.addColorStop(0.55, '#33415e')
    grd.addColorStop(1, '#1f2840')
    g.fillStyle = grd
    g.fillRect(0, 0, 256, 512)
    g.fillStyle = 'rgba(255,255,255,0.08)'
    g.beginPath()
    g.moveTo(40, 0)
    g.lineTo(130, 0)
    g.lineTo(60, 512)
    g.lineTo(0, 512)
    g.fill()
    g.fillStyle = '#9aa1ad'
    g.fillRect(0, 0, 8, 512)
    g.fillRect(0, 250, 256, 6)
    return tex(c)
  })

/* ---------------------------------------------------------------- printed finishes */

/** Starfield vinyl print for navy faces (4 m tile, world UVs). */
export const starfieldTexture = (base = P.deepNavy, seed = 3) =>
  memo(`starfield:${base}:${seed}`, () => {
    const [c, g] = canvas(1024, 1024)
    const r = rng(seed)
    g.fillStyle = base
    g.fillRect(0, 0, 1024, 1024)
    const neb = g.createRadialGradient(300, 700, 10, 300, 700, 520)
    neb.addColorStop(0, 'rgba(117,69,232,0.32)')
    neb.addColorStop(1, 'rgba(117,69,232,0)')
    g.fillStyle = neb
    g.fillRect(0, 0, 1024, 1024)
    const neb2 = g.createRadialGradient(820, 220, 10, 820, 220, 420)
    neb2.addColorStop(0, 'rgba(40,107,255,0.25)')
    neb2.addColorStop(1, 'rgba(40,107,255,0)')
    g.fillStyle = neb2
    g.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 520; i++) {
      g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`
      const s = r() < 0.92 ? 1.6 : 3
      g.beginPath()
      g.arc(r() * 1024, r() * 1024, s, 0, Math.PI * 2)
      g.fill()
    }
    const cols = [P.sunshineYellow, P.neonTeal, P.magenta, '#ffffff']
    for (let i = 0; i < 16; i++) star4(g, r() * 1024, r() * 1024, 8 + r() * 14, cols[i % 4])
    g.strokeStyle = 'rgba(255,255,255,0.12)'
    g.lineWidth = 2
    g.beginPath()
    g.ellipse(512, 512, 460, 150, -0.35, 0, Math.PI * 2)
    g.stroke()
    return tex(c, { repeat: [0.25, 0.25] })
  })

/** Banded planet surface (equirectangular). */
export const planetTexture = (bands, seed = 1) =>
  memo(`planet:${bands.join()}:${seed}`, () => {
    const [c, g] = canvas(1024, 512)
    const r = rng(seed)
    const n = bands.length
    let y = 0
    while (y < 512) {
      const h = 30 + r() * 70
      g.fillStyle = bands[Math.floor(r() * n)]
      g.fillRect(0, y, 1024, h + 2)
      y += h
    }
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(255,255,255,${r() * 0.08})`
      g.fillRect(r() * 1024, r() * 512, 40 + r() * 140, 2 + r() * 4)
    }
    for (let i = 0; i < 6; i++) {
      g.fillStyle = 'rgba(255,255,255,0.18)'
      g.beginPath()
      g.ellipse(r() * 1024, 120 + r() * 280, 30 + r() * 50, 12 + r() * 16, 0, 0, Math.PI * 2)
      g.fill()
    }
    return tex(c, { wrap: false })
  })

/** Wonder Path floor film (width × 12 m, laid along −z towards the portal). */
export const floorPathTexture = (widthM = 7, lengthM = 12, laneMarker = false) =>
  memo(`floor:${widthM.toFixed(2)}:${lengthM}:${laneMarker}`, () => {
    const W = 1024
    const H = Math.round((W * lengthM) / widthM)
    const [c, g] = canvas(W, H)
    const px = W / widthM
    const r = rng(11)
    const grd = g.createLinearGradient(0, 0, 0, H)
    grd.addColorStop(0, '#152463')
    grd.addColorStop(1, '#22175a')
    g.fillStyle = grd
    g.beginPath()
    g.roundRect(0, 0, W, H, 0.6 * px)
    g.fill()
    // orbit lines
    g.strokeStyle = 'rgba(36,214,197,0.55)'
    g.lineWidth = 0.05 * px
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      g.ellipse(W / 2, H * (0.25 + i * 0.18), W * 0.62, H * 0.06, 0, 0, Math.PI * 2)
      g.stroke()
    }
    // stars
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`
      g.beginPath()
      g.arc(r() * W, r() * H, 1.5 + r() * 2.5, 0, Math.PI * 2)
      g.fill()
    }
    const cols = [P.sunshineYellow, P.magenta, P.neonTeal]
    for (let i = 0; i < 18; i++) star5(g, r() * W, r() * H, 0.12 * px + r() * 0.1 * px, cols[i % 3], r() * 3)
    // chevrons pointing into the portal (towards top = −z)
    g.fillStyle = 'rgba(255,212,59,0.92)'
    for (let i = 0; i < 6; i++) {
      const cy = H * (0.86 - i * 0.12)
      const s = 0.42 * px
      g.beginPath()
      g.moveTo(W / 2 - s, cy + s * 0.55)
      g.lineTo(W / 2, cy - s * 0.2)
      g.lineTo(W / 2 + s, cy + s * 0.55)
      g.lineTo(W / 2 + s, cy + s * 0.9)
      g.lineTo(W / 2, cy + s * 0.15)
      g.lineTo(W / 2 - s, cy + s * 0.9)
      g.closePath()
      g.fill()
    }
    // welcome text near the portal end
    g.fillStyle = '#f7f8fc'
    g.font = `700 ${0.42 * px}px ${DISPLAY}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('WELCOME, EXPLORERS!', W / 2, H * 0.08)
    // accessible-lane marker (only where there are entry lanes: Option C)
    if (laneMarker) {
      g.fillStyle = 'rgba(247,248,252,0.85)'
      g.font = `600 ${0.2 * px}px ${SANS}`
      g.fillText('ACCESSIBLE & BUGGY LANE  →', W * 0.79, H * 0.97)
    }
    const t = tex(c, { wrap: false })
    return t
  })

/** Photo-spot floor marker. */
export const photoSpotTexture = () =>
  memo('photospot', () => {
    const [c, g] = canvas(512, 512)
    g.translate(256, 256)
    g.fillStyle = P.deepNavy
    g.beginPath()
    g.arc(0, 0, 250, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = P.sunshineYellow
    g.lineWidth = 10
    g.setLineDash([22, 16])
    g.beginPath()
    g.arc(0, 0, 228, 0, Math.PI * 2)
    g.stroke()
    g.setLineDash([])
    // camera icon
    g.fillStyle = P.sunshineYellow
    g.beginPath()
    g.roundRect(-70, -100, 140, 92, 18)
    g.fill()
    g.fillRect(-28, -118, 56, 22)
    g.fillStyle = P.deepNavy
    g.beginPath()
    g.arc(0, -54, 30, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#f7f8fc'
    g.font = `700 54px ${DISPLAY}`
    g.textAlign = 'center'
    g.fillText('PHOTO SPOT', 0, 62)
    g.font = `600 26px ${SANS}`
    g.fillStyle = P.neonTeal
    g.fillText('SMILE WITH COSMO!', 0, 106)
    // footprints
    g.fillStyle = 'rgba(247,248,252,0.85)'
    for (const s of [-1, 1]) {
      g.beginPath()
      g.ellipse(s * 34, 170, 16, 30, s * 0.15, 0, Math.PI * 2)
      g.fill()
    }
    return tex(c, { wrap: false })
  })

/** Printed barrier skin (2.0 × 1.0 m panel). */
export const barrierTexture = (accent = P.magenta) =>
  memo(`barrier:${accent}`, () => {
    const [c, g] = canvas(1024, 512)
    g.fillStyle = P.deepNavy
    g.fillRect(0, 0, 1024, 512)
    g.fillStyle = accent
    g.fillRect(0, 430, 1024, 82)
    const r = rng(4)
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`
      g.beginPath()
      g.arc(r() * 1024, r() * 420, 2 + r() * 2, 0, Math.PI * 2)
      g.fill()
    }
    star5(g, 120, 210, 56, P.sunshineYellow)
    g.fillStyle = '#f7f8fc'
    g.font = `700 92px ${DISPLAY}`
    g.textBaseline = 'middle'
    g.fillText('GET YOUR QR READY', 210, 180)
    g.font = `600 44px ${SANS}`
    g.fillStyle = P.neonTeal
    g.fillText('5–7 FEB 2027  ·  HITEX KIDS’ FAIR', 214, 280)
    g.fillStyle = P.deepNavy
    g.font = `700 40px ${SANS}`
    g.fillText('THE WONDERVERSE', 40, 472)
    return tex(c, { wrap: false })
  })

/** Event-date panel for the orbit wall. */
export const datePanelTexture = () =>
  memo('dates', () => {
    const [c, g] = canvas(1024, 384)
    g.fillStyle = '#f7f8fc'
    g.fillRect(0, 0, 1024, 384)
    g.fillStyle = P.deepNavy
    g.font = `700 112px ${DISPLAY}`
    g.textBaseline = 'alphabetic'
    g.fillText('5–7 FEB 2027', 44, 150)
    g.fillStyle = P.cosmicPurple
    g.font = `700 44px ${SANS}`
    g.fillText('HITEX EXHIBITION CENTRE · HYDERABAD', 48, 236)
    g.fillStyle = P.magenta
    g.fillRect(48, 282, 160, 14)
    g.fillStyle = P.neonTeal
    g.fillRect(216, 282, 160, 14)
    g.fillStyle = P.sunshineYellow
    g.fillRect(384, 282, 160, 14)
    g.fillStyle = '#4a5276'
    g.font = `600 34px ${SANS}`
    g.fillText('#WONDERVERSE2027', 48, 350)
    return tex(c, { wrap: false })
  })

/** Rear-face graphic for visitors leaving through the forecourt. */
export const rearGraphicTexture = () =>
  memo('rear', () => {
    const [c, g] = canvas(1024, 256)
    g.clearRect(0, 0, 1024, 256)
    g.fillStyle = '#f7f8fc'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    let fs = 92
    g.font = `700 ${fs}px ${DISPLAY}`
    const tw = g.measureText('SEE YOU AGAIN, EXPLORER!').width
    if (tw > 960) fs = Math.floor((fs * 960) / tw)
    g.font = `700 ${fs}px ${DISPLAY}`
    g.fillText('SEE YOU AGAIN, EXPLORER!', 512, 110)
    g.fillStyle = P.sunshineYellow
    g.font = `600 40px ${SANS}`
    g.fillText('THE WONDERVERSE · HITEX KIDS’ FAIR 2027', 512, 200)
    return tex(c, { wrap: false })
  })

/** PIXEL's screen face. */
export const pixelFaceTexture = () =>
  memo('pixelface', () => {
    const [c, g] = canvas(256, 256)
    g.fillStyle = '#0c1640'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = 'rgba(36,214,197,0.08)'
    for (let y = 0; y < 256; y += 8) g.fillRect(0, y, 256, 3)
    g.fillStyle = P.neonTeal
    const px = (x, y, w = 1, h = 1) => g.fillRect(x * 16, y * 16, w * 16 - 2, h * 16 - 2)
    px(3, 4, 3, 4)
    px(10, 4, 3, 4)
    g.fillStyle = '#ffffff'
    px(4, 5)
    px(11, 5)
    g.fillStyle = P.magenta
    px(2, 10, 2, 1)
    px(12, 10, 2, 1)
    g.fillStyle = P.neonTeal
    px(5, 11, 1, 1)
    px(6, 12, 4, 1)
    px(10, 11, 1, 1)
    return tex(c, { wrap: false, aniso: 4 })
  })

/** BUBBLES' open storybook pages. */
export const bookTexture = () =>
  memo('book', () => {
    const [c, g] = canvas(512, 256)
    g.fillStyle = '#fffaf0'
    g.fillRect(0, 0, 512, 256)
    g.fillStyle = 'rgba(16,26,66,0.08)'
    g.fillRect(250, 0, 12, 256)
    g.fillStyle = 'rgba(16,26,66,0.35)'
    for (let i = 0; i < 7; i++) {
      g.fillRect(28, 40 + i * 26, 190 - (i % 3) * 30, 7)
      g.fillRect(292, 120 + i * 18, 180 - (i % 2) * 40, 6)
    }
    star5(g, 380, 70, 38, P.sunshineYellow)
    g.fillStyle = P.cosmicPurple
    g.beginPath()
    g.arc(330, 80, 22, 0, Math.PI * 2)
    g.fill()
    return tex(c, { wrap: false })
  })

/** Variant C: full printed fascia. */
export const fasciaTexture = (w = 13, h = 2.4) =>
  memo(`fascia:${w.toFixed(2)}:${h.toFixed(2)}`, () => {
    const W = 2048
    const H = Math.round((W * h) / w)
    const [c, g] = canvas(W, H)
    const px = W / w
    const grd = g.createLinearGradient(0, 0, W, 0)
    grd.addColorStop(0, P.cosmicPurple)
    grd.addColorStop(0.5, P.deepNavy)
    grd.addColorStop(1, P.electricBlue)
    g.fillStyle = grd
    g.fillRect(0, 0, W, H)
    const r = rng(9)
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.6})`
      g.beginPath()
      g.arc(r() * W, r() * H, 1.5 + r() * 2.5, 0, Math.PI * 2)
      g.fill()
    }
    const cols = [P.sunshineYellow, P.neonTeal, P.magenta]
    for (let i = 0; i < 14; i++) star5(g, r() * W, r() * H, 10 + r() * 22, cols[i % 3], r() * 3)
    // planets at the ends
    for (const [x, col, rr] of [
      [0.9 * px, P.coralOrange, 0.75 * px],
      [w * px - 1.0 * px, P.neonTeal, 0.6 * px],
    ]) {
      g.fillStyle = col
      g.beginPath()
      g.arc(x, H * 0.55, rr, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = P.sunshineYellow
      g.lineWidth = 0.08 * px
      g.beginPath()
      g.ellipse(x, H * 0.55, rr * 1.6, rr * 0.35, -0.3, 0, Math.PI * 2)
      g.stroke()
    }
    return tex(c, { wrap: false })
  })

/** Variant C: stretch-fabric tower wrap. */
export const wrapTexture = (a = P.magenta, b = P.cosmicPurple) =>
  memo(`wrap:${a}:${b}`, () => {
    const [c, g] = canvas(256, 1024)
    const grd = g.createLinearGradient(0, 1024, 0, 0)
    grd.addColorStop(0, a)
    grd.addColorStop(1, b)
    g.fillStyle = grd
    g.fillRect(0, 0, 256, 1024)
    const r = rng(5)
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`
      g.beginPath()
      g.arc(r() * 256, r() * 1024, 1.5 + r() * 2, 0, Math.PI * 2)
      g.fill()
    }
    star5(g, 128, 220, 46, P.sunshineYellow)
    g.strokeStyle = 'rgba(255,255,255,0.5)'
    g.lineWidth = 5
    g.beginPath()
    g.ellipse(128, 640, 100, 30, -0.3, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = P.neonTeal
    g.beginPath()
    g.arc(128, 640, 52, 0, Math.PI * 2)
    g.fill()
    return tex(c, { wrap: false })
  })

/** QR pedestal head. */
export const scannerTexture = () =>
  memo('scanner', () => {
    const [c, g] = canvas(256, 256)
    g.fillStyle = P.deepNavy
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#f7f8fc'
    const r = rng(2)
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (r() > 0.5) g.fillRect(56 + x * 16, 40 + y * 16, 14, 14)
    for (const [x, y] of [
      [56, 40],
      [56 + 6 * 16, 40],
      [56, 40 + 6 * 16],
    ]) {
      g.fillStyle = '#f7f8fc'
      g.fillRect(x, y, 46, 46)
      g.fillStyle = P.deepNavy
      g.fillRect(x + 8, y + 8, 30, 30)
      g.fillStyle = '#f7f8fc'
      g.fillRect(x + 15, y + 15, 16, 16)
    }
    g.fillStyle = P.neonTeal
    g.font = `700 26px ${SANS}`
    g.textAlign = 'center'
    g.fillText('SCAN HERE', 128, 228)
    return tex(c, { wrap: false, aniso: 4 })
  })

/**
 * Variant C tunnel skins: one tile per frame bay (repeat along the tunnel).
 * kind: 'outer' (printed cosmic wall facing the forecourt), 'inner' (starfield inside), 'ceiling'.
 */
export const tunnelTexture = (kind = 'outer') =>
  memo(`tunnel:${kind}`, () => {
    const [c, g] = canvas(1024, 1024)
    const r = rng(kind === 'outer' ? 21 : kind === 'inner' ? 22 : 23)
    const grd = g.createLinearGradient(0, 1024, 0, 0)
    if (kind === 'outer') {
      grd.addColorStop(0, P.deepNavy)
      grd.addColorStop(0.55, P.cosmicPurple)
      grd.addColorStop(1, P.electricBlue)
    } else {
      grd.addColorStop(0, '#0b1233')
      grd.addColorStop(1, kind === 'ceiling' ? '#141d4f' : '#1a1f5c')
    }
    g.fillStyle = grd
    g.fillRect(0, 0, 1024, 1024)
    if (kind !== 'outer') {
      // soft nebula clouds
      for (const [col, a] of [[P.magenta, 0.16], [P.neonTeal, 0.12], [P.cosmicPurple, 0.22]]) {
        const x = r() * 1024
        const y = r() * 1024
        const rad = g.createRadialGradient(x, y, 10, x, y, 300 + r() * 200)
        rad.addColorStop(0, col + Math.round(a * 255).toString(16).padStart(2, '0'))
        rad.addColorStop(1, col + '00')
        g.fillStyle = rad
        g.fillRect(0, 0, 1024, 1024)
      }
    }
    const n = kind === 'ceiling' ? 420 : 220
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.65})`
      g.beginPath()
      g.arc(r() * 1024, r() * 1024, 1.2 + r() * 2.6, 0, Math.PI * 2)
      g.fill()
    }
    const cols = [P.sunshineYellow, P.neonTeal, P.magenta]
    for (let i = 0; i < (kind === 'outer' ? 7 : 4); i++) star5(g, 60 + r() * 904, 60 + r() * 904, 12 + r() * 20, cols[i % 3], r() * 3)
    if (kind === 'outer') {
      // an orbit swoosh across the bay, continuous from tile to tile
      g.strokeStyle = P.sunshineYellow
      g.lineWidth = 10
      g.beginPath()
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 300 + 70 * Math.sin((x / 1024) * Math.PI * 2))
      g.stroke()
      g.strokeStyle = P.neonTeal
      g.lineWidth = 5
      g.beginPath()
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 330 + 70 * Math.sin((x / 1024) * Math.PI * 2 + 0.6))
      g.stroke()
    }
    return tex(c)
  })
