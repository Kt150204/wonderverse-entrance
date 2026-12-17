/**
 * Full-screen presentation mode: a guided sequence of camera views with captions,
 * stepped with the arrow keys / space, or the on-screen controls.
 */
import { useEffect, useMemo } from 'react'
import { create } from 'zustand'
import { useStore } from '../state/store'
import { TITLE, CONCEPT } from '../config/content'
import { VARIANTS, RECOMMENDATION } from '../config/variants'
import { VIEW_LABEL } from '../three/views'
import { exitFullscreen, enterFullscreen } from '../lib/fullscreen'
import { HAS_BUDGET, formatLakh, useVariantTotals } from '../config/budgetSource'

// Captions may depend on the variant: text(variantId).
const byV = (o) => (v) => o[v] ?? o.C
const SLIDES = [
  { view: 'hero', kind: 'title' },
  { view: 'approach', title: 'Arriving at the forecourt', text: () => CONCEPT.statement },
  {
    view: 'front',
    title: 'Front elevation',
    text: byV({
      A: 'Under 14 ft overall, including the planet, the crest and the stars. The innermost frame keeps a clear walk-through passage of 8–10 ft, and nothing projects into it.',
      B: 'Under 14 ft overall, orbit arcs included. The WONDERVERSE bridge spans the open ring above a clear passage of 8–10 ft, and the orbit arcs stay clear of the name.',
      C: 'Under 14 ft overall. The WONDERVERSE light-box and the event line sit on a shaped fascia over an 8–10 ft clear passage, with a separate exit to the side.',
    }),
  },
  { view: 'hero', title: 'Three-quarter view', text: () => CONCEPT.paragraphs[1] },
  {
    view: 'side',
    title: 'Side elevation: the extension to the hall',
    text: byV({
      A: 'The innermost frame continues as an enclosed vault: coloured ribs of the same opening under a starfield fabric skin and an LED runway, right up to the hall line, where an end frame of the same profile meets the doors. Nothing touches the façade.',
      B: 'The ring opening continues as an enclosed round tunnel: spectrum hoops, a starfield fabric skin and LED orbit rails, right up to the hall line, where a magenta hall ring meets the doors. Nothing touches the façade.',
      C: 'The gate opening carries on to the hall as an enclosed tunnel of hired truss frames in printed fabric, with portholes and an LED runway. Nothing touches the façade.',
    }),
  },
  {
    view: 'rear',
    title: 'From the hall doors',
    text: byV({
      A: 'Seen from inside the hall: the end frame stands 150 mm in front of the façade line and keeps the full clear passage. Doors, emergency exits and services stay free.',
      B: 'Seen from inside the hall: the hall ring stands 150 mm in front of the façade line and keeps the full clear passage. Doors, emergency exits and services stay free.',
      C: 'Seen from inside the hall: the tunnel ends 150 mm in front of the façade line and keeps the full clear passage. Doors, emergency exits and services stay free.',
    }),
  },
  {
    view: 'top',
    title: 'Plan view',
    text: byV({
      A: 'QR checking lanes in front, then one enclosed passage through the portal and the vault to the hall doors. The photo spot and exit gate sit to the sides.',
      B: 'QR checking lanes in front, then one enclosed passage through the ring and the tunnel to the hall doors. The photo spot and exit gate sit to the sides.',
      C: 'QR checking lanes in front, then one enclosed passage through the gate and the tunnel to the hall. A separate exit to the right and a photo spot to the side.',
    }),
  },
  { view: 'detail-logo', title: 'Logo & lettering', text: () => 'Opal acrylic faces with coloured returns; the ringed planet is the “O”.' },
  { view: 'detail-edge', title: 'Frame edge & LED', text: () => 'CNC-cut profiles, PU paint and LED neon set into the edge. Premium through detail, not spend.' },
  { view: 'hero', exploded: true, title: 'How it is built', text: () => 'Hired truss and ballasted base frames inside; CNC cladding, lettering and lighting go on as modules.' },
  { view: 'night', night: true, title: 'After dark', text: () => 'The same geometry redrawn as lines of light.' },
  { view: 'hero', kind: 'reco' },
]

const useSlideIndex = create((set) => ({ i: 0, set: (i) => set({ i: Math.max(0, Math.min(SLIDES.length - 1, i)) }) }))

export function useSlides() {
  return useMemo(
    () => ({
      next: () => useSlideIndex.getState().set(useSlideIndex.getState().i + 1),
      prev: () => useSlideIndex.getState().set(useSlideIndex.getState().i - 1),
    }),
    [],
  )
}

export default function Presentation() {
  const i = useSlideIndex((s) => s.i)
  const setI = useSlideIndex((s) => s.set)
  const variant = useStore((s) => s.variant)
  const totals = useVariantTotals()
  const slide = SLIDES[i]

  useEffect(() => {
    enterFullscreen()
    setI(0)
    return () => {
      exitFullscreen()
      const st = useStore.getState()
      st.setExploded(false)
    }
  }, [setI])

  useEffect(() => {
    const st = useStore.getState()
    st.select(null)
    st.setExploded(!!slide.exploded)
    st.setNight(!!slide.night)
    st.setView(slide.view)
  }, [slide])

  const v = VARIANTS.find((x) => x.id === variant)
  return (
    <div className="present">
      {slide.kind === 'title' ? (
        <div className="p-title">
          <p className="p-kicker">{TITLE.event}</p>
          <h1>
            <span>{TITLE.l1}</span>
            <span className="t2">{TITLE.l2}</span>
          </h1>
          <p className="t3">{TITLE.l3}</p>
          <p className="p-tag">{TITLE.tagline}</p>
        </div>
      ) : slide.kind === 'reco' ? (
        <div className="p-caption p-reco">
          <p className="p-kicker">Recommendation</p>
          <h2>{RECOMMENDATION.title}</h2>
          <ol>
            {RECOMMENDATION.reasons.slice(0, 3).map((r, k) => (
              <li key={k}>{r}</li>
            ))}
          </ol>
          {HAS_BUDGET && (
            <p className="p-costs">
              {VARIANTS.map((x) => (
                <span key={x.id}>
                  {x.code} {x.name}: <b>{formatLakh(totals[x.id])}</b>
                </span>
              ))}
            </p>
          )}
        </div>
      ) : (
        <div className="p-caption">
          <p className="p-kicker">
            {v.code} · {v.name} · {VIEW_LABEL[slide.view]}
          </p>
          <h2>{slide.title}</h2>
          <p>{slide.text(variant)}</p>
        </div>
      )}
      <div className="p-controls">
        <button onClick={() => setI(i - 1)} disabled={i === 0} aria-label="Previous">
          ←
        </button>
        <span className="mono">
          {String(i + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
        </span>
        <button onClick={() => setI(i + 1)} disabled={i === SLIDES.length - 1} aria-label="Next">
          →
        </button>
        <button className="p-exit" onClick={() => useStore.getState().setPresentation(false)}>
          Exit · Esc
        </button>
      </div>
      <div className="p-progress">
        <i style={{ width: `${((i + 1) / SLIDES.length) * 100}%` }} />
      </div>
    </div>
  )
}
