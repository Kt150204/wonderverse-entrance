import { create } from 'zustand'
import { DEFAULT_DIMS } from '../config/dimensions'
import { RECOMMENDED } from '../config/variants'

export const KINDS = [
  { id: 'structure', label: 'Structure', hint: 'Truss, base frames, ballast' },
  { id: 'cladding', label: 'Painted cladding', hint: 'CNC ply / MDF, PU paint' },
  { id: 'lettering', label: 'Dimensional lettering', hint: 'Acrylic-faced letters' },
  { id: 'graphics', label: 'Printed graphics', hint: 'Vinyl, fabric, barrier skins' },
  { id: 'lighting', label: 'LED lighting', hint: 'Neon flex, wash floods' },
  { id: 'sculpture', label: 'Sculpture', hint: 'Mascots, planets' },
  { id: 'flooring', label: 'Flooring', hint: 'Floor film, photo spot' },
  { id: 'people', label: 'Scale figures', hint: '' },
  { id: 'context', label: 'Venue context', hint: 'Hall frontage, forecourt' },
]

const BUDGET_KEY = 'wonderverse-entrance-budget-v1'
const DIMS_KEY = 'wonderverse-entrance-dims-v6' // v6: revision 5 (round-1 designs at 14 ft with tunnels to the hall)
const load = (k, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(k))
    return v && typeof v === 'object' ? v : fallback
  } catch {
    return fallback
  }
}
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* storage unavailable: keep in memory */
  }
}
const storedDims = load(DIMS_KEY, {})
// The public build is locked to the design-only view (see vite.config.js). In development and
// `build:full`, the full interface is the default; '?design' opens the design-only view and T toggles it.
// eslint-disable-next-line no-undef
const LOCKED = typeof __SITE_LOCKED__ !== 'undefined' && __SITE_LOCKED__
const DESIGN_ONLY = LOCKED || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('design'))
const initialDims = Object.fromEntries(['A', 'B', 'C'].map((v) => [v, { ...DEFAULT_DIMS[v], ...(storedDims[v] || {}) }]))

export const useStore = create((set, get) => ({
  phase: DESIGN_ONLY ? 'explore' : 'intro',
  setPhase: (phase) => set({ phase }),

  designOnly: DESIGN_ONLY,
  setDesignOnly: (designOnly) => set({ designOnly: LOCKED || designOnly, selected: null, hovered: null, presentation: false }),

  variant: RECOMMENDED,
  setVariant: (variant) => set({ variant, selected: null, exploded: false }),

  dims: initialDims,
  setDim: (key, value) =>
    set((s) => {
      const dims = { ...s.dims, [s.variant]: { ...s.dims[s.variant], [key]: value } }
      save(DIMS_KEY, dims)
      return { dims }
    }),
  resetDims: () =>
    set((s) => {
      const dims = { ...s.dims, [s.variant]: { ...DEFAULT_DIMS[s.variant] } }
      save(DIMS_KEY, dims)
      return { dims }
    }),

  view: 'hero',
  viewNonce: 0,
  setView: (view) => set((s) => ({ view, viewNonce: s.viewNonce + 1, night: view === 'night' ? true : s.night })),

  night: false,
  setNight: (night) => set({ night }),

  showDims: true,
  setShowDims: (showDims) => set({ showDims }),

  // overall bounding box of the selected variation's structure, measured from the meshes in the viewer
  measured: null,
  setMeasured: (measured) => set({ measured }),

  exploded: false,
  setExploded: (exploded) => set({ exploded }),

  hidden: { structure: false, cladding: false, lettering: false, graphics: false, lighting: false, sculpture: false, flooring: false, people: false, context: false },
  toggleKind: (k) => set((s) => ({ hidden: { ...s.hidden, [k]: !s.hidden[k] } })),
  showAllKinds: () => set((s) => ({ hidden: Object.fromEntries(Object.keys(s.hidden).map((k) => [k, false])) })),

  selected: null,
  hovered: null,
  select: (selected) => set({ selected }),
  setHovered: (hovered) => set({ hovered }),

  panel: null,
  setPanel: (panel) => set((s) => ({ panel: s.panel === panel ? null : panel })),
  closePanel: () => set({ panel: null }),

  menu: null, // 'materials' | 'details'
  setMenu: (menu) => set((s) => ({ menu: s.menu === menu ? null : menu })),

  presentation: false,
  setPresentation: (presentation) => set({ presentation, panel: null, menu: null }),

  budget: load(BUDGET_KEY, { A: {}, B: {}, C: {} }),
  editLine: (variant, id, field, value) =>
    set((s) => {
      const cur = { ...(s.budget[variant] || {}) }
      const line = { ...(cur[id] || {}) }
      if (value === null || Number.isNaN(value)) delete line[field]
      else line[field] = value
      if (line.qty == null && line.rate == null) delete cur[id]
      else cur[id] = line
      const budget = { ...s.budget, [variant]: cur }
      save(BUDGET_KEY, budget)
      return { budget }
    }),
  resetBudget: (variant) =>
    set((s) => {
      const budget = { ...s.budget, [variant]: {} }
      save(BUDGET_KEY, budget)
      return { budget }
    }),

  shotNonce: 0,
  requestShot: () => set((s) => ({ shotNonce: s.shotNonce + 1 })),
}))

if (import.meta.env?.DEV && typeof window !== 'undefined') window.__store = useStore
