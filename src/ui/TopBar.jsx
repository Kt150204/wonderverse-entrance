import { useStore } from '../state/store'
import { VARIANTS, RECOMMENDED } from '../config/variants'
import { HAS_BUDGET, formatLakh, useVariantTotals } from '../config/budgetSource'

export default function TopBar() {
  const variant = useStore((s) => s.variant)
  const setVariant = useStore((s) => s.setVariant)
  const totals = useVariantTotals()
  return (
    <header className="topbar">
      <div className="masthead">
        <span className="mh-mark" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <div>
          <div className="mh-title">The Wonderverse</div>
          <div className="mh-sub">Portal of Wonder · Grand Entrance</div>
        </div>
      </div>
      <nav className="variant-switch" aria-label="Design variations">
        {VARIANTS.map((v) => (
          <button key={v.id} className={`vs-item ${variant === v.id ? 'on' : ''}`} onClick={() => setVariant(v.id)} title={`${v.name} (key ${v.id})`}>
            <span className="vs-code">{v.code}</span>
            <span className="vs-text">
              <span className="vs-name">
                {v.name}
                {v.id === RECOMMENDED && <em className="vs-badge">Recommended</em>}
              </span>
              {HAS_BUDGET && <span className="vs-cost">est. {formatLakh(totals[v.id])}</span>}
            </span>
          </button>
        ))}
      </nav>
    </header>
  )
}
