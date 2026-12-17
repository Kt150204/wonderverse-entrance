import { useStore } from '../state/store'
import { VARIANTS } from '../config/variants'
import { VIEW_LABEL } from '../three/views'
import { clearances } from '../lib/portalMath'
import { SITE } from '../config/dimensions'
import { ftIn } from '../lib/units'

/** Overall size in m and ft-in. W × H × D is measured from the meshes in the viewer (bounding box). */
export default function TitleBlock() {
  const variant = useStore((s) => s.variant)
  const view = useStore((s) => s.view)
  const d = useStore((s) => s.dims[s.variant])
  const panel = useStore((s) => s.panel)
  const measured = useStore((s) => s.measured)
  const c = clearances(variant, d)
  const v = VARIANTS.find((x) => x.id === variant)
  if (panel) return null
  const m = measured && measured.variant === variant ? measured : null
  const W = m ? m.w : c.overallWidth
  const H = m ? m.h : c.overallHeight
  const D = m ? m.d : c.depth
  const underLimit = H <= SITE.maxHeight + 1e-6
  return (
    <div className="titleblock">
      <div className="tb-row">
        <span className="tb-k">View</span>
        <span className="tb-v">{VIEW_LABEL[view]}</span>
      </div>
      <div className="tb-row">
        <span className="tb-k">Option</span>
        <span className="tb-v">
          {v.code} · {v.name}
        </span>
      </div>
      <div className="tb-row">
        <span className="tb-k">W × H × D</span>
        <span className="tb-v mono">
          {W.toFixed(2)} × {H.toFixed(2)} × {D.toFixed(2)} m
          <br />
          {ftIn(W)} × {ftIn(H)} × {ftIn(D)}
        </span>
      </div>
      {(
        <div className="tb-row">
          <span className="tb-k">Clear</span>
          <span className="tb-v mono">
            {c.entryWidth.toFixed(2)} × {c.designClearHeight.toFixed(2)} m · {ftIn(c.entryWidth)} × {ftIn(c.designClearHeight)}
          </span>
        </div>
      )}
      <div className="tb-row">
        <span className="tb-k">Height</span>
        <span className={`tb-v ${underLimit ? 'tb-ok' : 'tb-bad'}`}>
          {underLimit ? `✓ under the 14′ 0″ limit (${ftIn(H)} max)` : '✕ exceeds 14 ft'}
        </span>
      </div>
      <div className="tb-foot">{m ? 'Overall size measured from the model meshes. ' : ''}Design dimensions, not verified site measurements · 1 unit = 1 m</div>
    </div>
  )
}
