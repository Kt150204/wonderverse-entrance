import { useStore } from '../state/store'
import { VIEW_LIST } from '../three/views'

const DOTS = [
  { id: 'A', color: 'var(--blue)' },
  { id: 'B', color: 'var(--magenta)' },
  { id: 'C', color: 'var(--yellow)' },
]

/**
 * Text-free controls for the design-only presentation: one dot per option (A, B, C left to right),
 * previous / next view, and day / night. Press T to bring back the full interface.
 */
export default function DesignNav() {
  const variant = useStore((s) => s.variant)
  const setVariant = useStore((s) => s.setVariant)
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const night = useStore((s) => s.night)
  const setNight = useStore((s) => s.setNight)
  const views = VIEW_LIST.filter((v) => v.id !== 'night')
  const i = Math.max(0, views.findIndex((v) => v.id === view))
  const step = (k) => setView(views[(i + k + views.length) % views.length].id)
  return (
    <nav className="design-nav" aria-label="Design options and views">
      <button className="dn-btn" onClick={() => step(-1)} aria-label="Previous view">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="dn-dots">
        {DOTS.map((o) => (
          <button key={o.id} className={`dn-dot ${variant === o.id ? 'is-on' : ''}`} style={{ '--dot': o.color }} onClick={() => setVariant(o.id)} aria-label={`Option ${o.id}`} aria-pressed={variant === o.id} />
        ))}
      </div>
      <button className="dn-btn" onClick={() => step(1)} aria-label="Next view">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <span className="dn-rule" />
      <button className="dn-btn" onClick={() => setNight(!night)} aria-label={night ? 'Day' : 'Night'}>
        {night ? (
          <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        )}
      </button>
    </nav>
  )
}
