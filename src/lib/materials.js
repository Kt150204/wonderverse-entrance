/**
 * MATERIALS — physically-based finishes for the specified materials, cached and shared.
 * Every self-lit material (LED neon, opal acrylic faces, screens) is registered with a
 * day and a night intensity; applyNight(k) blends them as the scene fades to night.
 */
import * as THREE from 'three'

const cache = new Map()
const glowing = new Set()

const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

/** Gloss PU paint on MDF (the main scenic finish). */
export const paint = (color, gloss = 0.62) =>
  memo(`paint:${color}:${gloss}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.62 - gloss * 0.42, metalness: 0, clearcoat: gloss * 0.9, clearcoatRoughness: 0.22 }))

/** Matt surfaces: printed vinyl, fabric, floor film. */
export const matt = (color, map = null, roughness = 0.82) => memo(`matt:${color}:${map?.uuid}:${roughness}`, () => new THREE.MeshStandardMaterial({ color, map, roughness, metalness: 0 }))

/** Hard-coated sculpture (FRP / polyurea) with automotive gloss paint. */
export const frp = (color, map = null) =>
  memo(`frp:${color}:${map?.uuid}`, () => new THREE.MeshPhysicalMaterial({ color, map, roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.2, sheenColor: new THREE.Color('#ffffff') }))

/** Brushed / anodised aluminium and painted steel. */
export const metal = (color = '#b9c0cc', roughness = 0.38) => memo(`metal:${color}:${roughness}`, () => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness }))

/** Glossy dark visor / glass. */
export const glass = (color = '#0d1536', opacity = 1) =>
  memo(`glass:${color}:${opacity}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, transparent: opacity < 1, opacity }))

/** Clear acrylic (bubbles, bulbs). */
export const acrylic = (tint = '#dff6ff') =>
  memo(`acrylic:${tint}`, () => new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.04, metalness: 0, transmission: 0.92, thickness: 0.08, ior: 1.49, clearcoat: 1, transparent: true }))

function register(mat, day, night) {
  mat.userData.glow = { day, night }
  glowing.add(mat)
  return mat
}

/** LED neon flex: a coloured silicone tube that glows. */
export const neon = (color, day = 0.9, night = 4.2) =>
  memo(`neon:${color}`, () =>
    register(new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35), emissive: color, emissiveIntensity: day, roughness: 0.4, toneMapped: false }), day, night),
  )

/** Opal acrylic letter face: white by day, internally lit at night. */
export const opal = (color = '#f7f8fc', glowColor = '#fff6e0', day = 0.05, night = 1.6) =>
  memo(`opal:${color}:${glowColor}`, () =>
    register(new THREE.MeshPhysicalMaterial({ color, emissive: glowColor, emissiveIntensity: day, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.15 }), day, night),
  )

/** Any textured self-lit panel (screens, light-boxes, mascot eyes). */
export const screen = (map, color = '#ffffff', day = 0.55, night = 1.4) =>
  memo(`screen:${map?.uuid}:${color}`, () => register(new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: color, emissiveIntensity: day, roughness: 0.3 }), day, night))

/** Fixture lens of a wash light. */
export const lens = (color = '#fff4d6') => memo(`lens:${color}`, () => register(new THREE.MeshStandardMaterial({ color: '#d9dde6', emissive: color, emissiveIntensity: 0.0, roughness: 0.2, toneMapped: false }), 0.0, 5))

export function applyNight(k) {
  for (const m of glowing) {
    const g = m.userData.glow
    m.emissiveIntensity = g.day + (g.night - g.day) * k
  }
}
