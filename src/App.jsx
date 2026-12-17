import { useEffect, useState, lazy, Suspense } from 'react'
import { useStore } from './state/store'
import { VIEW_LIST } from './three/views'
import { toggleFullscreen } from './lib/fullscreen'
// '@interface' is the full interface in development and `build:full`, and the design-only one in the
// public build (see vite.config.js), so the public site carries no texts or budget at all.
import Interface from '@interface'

const Scene = lazy(() => import('./three/Scene'))

/** Canvas textures draw text, so wait for the web fonts before building the scene. */
function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const fams = ['700 40px Fredoka', '600 40px Fredoka', '600 20px Manrope', '700 20px Manrope']
    Promise.race([Promise.all(fams.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).then(() => setReady(true))
  }, [])
  return ready
}

/** Shortcuts shared by every interface: views, options, day/night, exploded view, full screen. */
function useShortcuts() {
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, select')) return
      const st = useStore.getState()
      if (st.phase === 'intro') return
      const v = VIEW_LIST.find((x) => x.key === e.key)
      if (v) return st.setView(v.id)
      const k = e.key.toLowerCase()
      if (k === 'n') st.setNight(!st.night)
      else if (k === 'e') st.setExploded(!st.exploded)
      else if (k === 'f') toggleFullscreen()
      else if (k === 'a' || k === 'b' || k === 'c') st.setVariant(k.toUpperCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

export default function App() {
  const ready = useFontsReady()
  const phase = useStore((s) => s.phase)
  const night = useStore((s) => s.night)
  const presentation = useStore((s) => s.presentation)
  const designOnly = useStore((s) => s.designOnly)
  useShortcuts()
  return (
    <div className={`app ${night ? 'is-night' : 'is-day'} ${presentation ? 'is-presenting' : ''} phase-${phase}`}>
      <div className="stage">
        {ready && (
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        )}
      </div>
      {!ready && <div className="loading">{designOnly ? '' : 'Preparing the model…'}</div>}
      <Interface />
    </div>
  )
}
