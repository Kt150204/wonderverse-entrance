/**
 * Dimension strings drawn in the 3D view (front, side, three-quarter and top views).
 * Values come from src/lib/dimensionSets.js, i.e. from the model's own layout.
 * Labels show metres and feet-inches. They are design dimensions, not site measurements.
 */
import { useMemo } from 'react'
import { Line, Html } from '@react-three/drei'
import { useStore } from '../state/store'
import { dimensionSet } from '../lib/dimensionSets'
import { DIM_VIEWS } from './views'

const COL = '#FFD43B'
const COL_STRONG = '#ff5fb7'
const LINE = { depthTest: false, transparent: true, toneMapped: false, renderOrder: 20 }

function Label({ at, label, caption, strong }) {
  return (
    <Html position={at} center zIndexRange={[14, 0]} pointerEvents="none" className="dim-anchor">
      <div className={`dim-label ${strong ? 'strong' : ''}`}>
        {label && <b>{label}</b>}
        {caption && <span>{caption}</span>}
      </div>
    </Html>
  )
}

function Dim({ it }) {
  const t = 0.14
  const [a, b] = [it.a, it.b]
  const tk = it.tick.map((v) => v * t)
  const col = it.strong ? COL_STRONG : COL
  const mid = [(a[0] + b[0]) / 2 + it.off[0], (a[1] + b[1]) / 2 + it.off[1], (a[2] + b[2]) / 2 + it.off[2]]
  return (
    <group>
      <Line points={[a, b]} color={col} lineWidth={it.strong ? 2.2 : 1.6} {...LINE} />
      {[a, b].map((p, i) => (
        <Line key={i} points={[p.map((v, k) => v - tk[k]), p.map((v, k) => v + tk[k])]} color={col} lineWidth={2.2} {...LINE} />
      ))}
      {it.ext.map(([p, q], i) => (
        <Line key={`e${i}`} points={[p, q]} color={col} lineWidth={1} dashed dashSize={0.12} gapSize={0.08} {...LINE} />
      ))}
      <Label at={mid} label={it.label} caption={it.caption} strong={it.strong} />
    </group>
  )
}

export default function DimensionOverlay() {
  const view = useStore((s) => s.view)
  const variant = useStore((s) => s.variant)
  const d = useStore((s) => s.dims[s.variant])
  const show = useStore((s) => s.showDims && !s.exploded && !s.designOnly)
  const phase = useStore((s) => s.phase)
  const measured = useStore((s) => (s.view === 'top' ? s.measured : null))
  const items = useMemo(() => (DIM_VIEWS.includes(view) ? dimensionSet(view, variant, d, measured) : []), [view, variant, d, measured])
  if (!show || phase === 'intro' || !items.length) return null
  return (
    <group>
      {items.map((it, i) => {
        if (it.poly)
          return (
            <group key={i}>
              <Line points={it.poly} color="#24D6C5" lineWidth={1.4} dashed={it.dashed} dashSize={0.18} gapSize={0.1} {...LINE} />
              {it.label && <Label at={it.at} label={it.label} caption={it.caption} />}
            </group>
          )
        if (it.note) return <Label key={i} at={it.at} label={it.label} caption={it.caption} />
        return <Dim key={i} it={it} />
      })}
    </group>
  )
}
