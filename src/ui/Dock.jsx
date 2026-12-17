import { useStore, KINDS } from '../state/store'
import { toggleFullscreen } from '../lib/fullscreen'

const I = {
  sun: <path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" />,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  explode: <path d="M12 3v5M12 16v5M3 12h5M16 12h5M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2" />,
  layers: <path d="M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5M2 17.5l10 5 10-5" />,
  present: <path d="M3 4h18v12H3zM8 20h8M12 16v4M10 8l5 2-5 2z" />,
  full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  dims: <path d="M3 17h18M3 14v6M21 14v6M7 4v9M4 7l3-3 3 3M4 10l3 3 3-3" />,
  shot: <path d="M4 7h3l2-3h6l2 3h3v13H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" />,
}
const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {d}
  </svg>
)

export default function Dock() {
  const night = useStore((s) => s.night)
  const setNight = useStore((s) => s.setNight)
  const exploded = useStore((s) => s.exploded)
  const setExploded = useStore((s) => s.setExploded)
  const menu = useStore((s) => s.menu)
  const setMenu = useStore((s) => s.setMenu)
  const hidden = useStore((s) => s.hidden)
  const toggleKind = useStore((s) => s.toggleKind)
  const showAllKinds = useStore((s) => s.showAllKinds)
  const setPresentation = useStore((s) => s.setPresentation)
  const requestShot = useStore((s) => s.requestShot)
  const showDims = useStore((s) => s.showDims)
  const setShowDims = useStore((s) => s.setShowDims)
  const nHidden = Object.values(hidden).filter(Boolean).length
  return (
    <div className="dock" role="toolbar" aria-label="Viewer tools">
      <button className={`tool ${night ? 'on' : ''}`} onClick={() => setNight(!night)} title="Day / night (N)">
        <Icon d={night ? I.moon : I.sun} />
        <span>{night ? 'Night' : 'Day'}</span>
      </button>
      <button className={`tool ${exploded ? 'on' : ''}`} onClick={() => setExploded(!exploded)} title="Exploded view (E)">
        <Icon d={I.explode} />
        <span>Explode</span>
      </button>
      <button className={`tool ${showDims ? 'on' : ''}`} onClick={() => setShowDims(!showDims)} title="Dimension strings in m and ft-in: front, side, three-quarter and top views (D)">
        <Icon d={I.dims} />
        <span>Dims</span>
      </button>
      <div className="tool-wrap">
        <button className={`tool ${menu === 'materials' || nHidden ? 'on' : ''}`} onClick={() => setMenu('materials')} title="Material visibility">
          <Icon d={I.layers} />
          <span>Layers{nHidden ? ` · ${nHidden} off` : ''}</span>
        </button>
        {menu === 'materials' && (
          <div className="popover up right">
            <p className="pop-title">Material visibility</p>
            {KINDS.map((k) => (
              <label key={k.id} className="pop-check">
                <input type="checkbox" checked={!hidden[k.id]} onChange={() => toggleKind(k.id)} />
                <span>
                  {k.label}
                  {k.hint && <small>{k.hint}</small>}
                </span>
              </label>
            ))}
            <button className="btn-ghost sm" onClick={showAllKinds} disabled={!nHidden}>
              Show all
            </button>
          </div>
        )}
      </div>
      <span className="dock-sep" />
      <button className="tool" onClick={() => setPresentation(true)} title="Presentation mode (P)">
        <Icon d={I.present} />
        <span>Present</span>
      </button>
      <button className="tool" onClick={toggleFullscreen} title="Full screen (F)">
        <Icon d={I.full} />
        <span>Full screen</span>
      </button>
      <button className="tool" onClick={requestShot} title="Save a PNG of this view">
        <Icon d={I.shot} />
        <span>Snapshot</span>
      </button>
    </div>
  )
}
