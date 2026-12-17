import { useStore } from '../state/store'
import { componentInfo } from '../config/components'

const KIND_LABEL = { structure: 'Structure', cladding: 'Painted cladding', lettering: 'Lettering', graphics: 'Printed graphics', lighting: 'Lighting', sculpture: 'Sculpture', flooring: 'Flooring' }

export default function ComponentCard() {
  const selected = useStore((s) => s.selected)
  const variant = useStore((s) => s.variant)
  const d = useStore((s) => s.dims[s.variant])
  const select = useStore((s) => s.select)
  const panel = useStore((s) => s.panel)
  if (!selected) return panel ? null : <p className="hint-select">Click any part of the gateway to see what it is and how it is made.</p>
  const info = componentInfo(selected, variant, d)
  if (!info) return null
  return (
    <aside className="card" key={selected}>
      <header>
        <p className="eyebrow">{KIND_LABEL[info.kind] || 'Component'}</p>
        <h3>{info.name}</h3>
        <button className="x" onClick={() => select(null)} aria-label="Close">
          ×
        </button>
      </header>
      <dl>
        <div>
          <dt>Approx. dimensions</dt>
          <dd className="mono">{info.dims}</dd>
        </div>
        <div>
          <dt>Material</dt>
          <dd>{info.material}</dd>
        </div>
        <div>
          <dt>Fabrication</dt>
          <dd>{info.fabrication}</dd>
        </div>
      </dl>
      {info.notes?.length > 0 && (
        <>
          <h5>Design notes</h5>
          <ul>
            {info.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </>
      )}
    </aside>
  )
}
