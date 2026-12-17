import { useStore } from '../state/store'
import { VIEW_LIST, DETAIL_LIST } from '../three/views'

export default function ViewStrip() {
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const menu = useStore((s) => s.menu)
  const setMenu = useStore((s) => s.setMenu)
  const isDetail = view.startsWith('detail-')
  return (
    <div className="viewstrip" role="toolbar" aria-label="Camera views">
      {VIEW_LIST.map((v) => (
        <button key={v.id} className={`vw ${view === v.id ? 'on' : ''}`} onClick={() => setView(v.id)} title={`${v.label} (key ${v.key})`}>
          <span className="vw-k">{v.key}</span>
          <span className="vw-l">{v.label}</span>
        </button>
      ))}
      <div className="vw-more">
        <button className={`vw ${isDetail ? 'on' : ''}`} onClick={() => setMenu('details')} aria-expanded={menu === 'details'}>
          <span className="vw-k">8</span>
          <span className="vw-l">Details ▴</span>
        </button>
        {menu === 'details' && (
          <div className="popover up">
            <p className="pop-title">Close-up details</p>
            {DETAIL_LIST.map((v) => (
              <button
                key={v.id}
                className={`pop-item ${view === v.id ? 'on' : ''}`}
                onClick={() => {
                  setView(v.id)
                  setMenu(null)
                }}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
