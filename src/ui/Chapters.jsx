import { useStore, KINDS } from '../state/store'
import { CONCEPT, INSPIRATION, FABRICATION, KEY_FEATURES, ASSUMPTIONS, DISCLAIMER, TITLE } from '../config/content'
import { VARIANTS, RECOMMENDATION, RECOMMENDED } from '../config/variants'
import { BRAND_SWATCHES, FINISHES } from '../config/palette'
import { SLIDERS, SITE, DEFAULT_DIMS } from '../config/dimensions'
import { clearances, layoutFor } from '../lib/portalMath'
import { ftIn } from '../lib/units'
import { HAS_BUDGET, BudgetPanel, formatLakh, useVariantTotals } from '../config/budgetSource'

const ALL_CHAPTERS = [
  { id: 'concept', n: '01', title: 'Concept' },
  { id: 'inspiration', n: '02', title: 'Inspiration' },
  { id: 'variations', n: '03', title: 'Variations' },
  { id: 'materials', n: '04', title: 'Materials' },
  { id: 'fabrication', n: '05', title: 'Fabrication' },
  { id: 'budget', n: '06', title: 'Budget' },
  { id: 'features', n: '07', title: 'Key features' },
  { id: 'dimensions', n: '08', title: 'Dimensions' },
  { id: 'assumptions', n: '09', title: 'Assumptions' },
]
// the Budget chapter only exists where the private budget is present (see config/budgetSource.js)
export const CHAPTERS = (HAS_BUDGET ? ALL_CHAPTERS : ALL_CHAPTERS.filter((c) => c.id !== 'budget')).map((c, i) => ({ ...c, n: String(i + 1).padStart(2, '0') }))

const fmt = (v, unit = 'm') => `${(Math.round(v * 100) / 100).toFixed(2)}${unit ? ' ' + unit : ''}`
const both = (v) => `${fmt(v)} · ${ftIn(v)}`

/* --------------------------------------------------------------- chapters */

function Concept() {
  return (
    <>
      <p className="lede">{CONCEPT.statement}</p>
      {CONCEPT.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <blockquote className="pull">“{TITLE.tagline}”</blockquote>
      <dl className="facts">
        <div>
          <dt>Event</dt>
          <dd>HITEX Kids’ Fair 2027 · 5–7 Feb</dd>
        </div>
        <div>
          <dt>Venue</dt>
          <dd>HITEX Exhibition Centre, Hyderabad</dd>
        </div>
        <div>
          <dt>Scope</dt>
          <dd>Main entrance gateway only</dd>
        </div>
        <div>
          <dt>Audience</dt>
          <dd>Children 3–14 and their families</dd>
        </div>
      </dl>
    </>
  )
}

const MOTIFS = {
  orbits: (
    <svg viewBox="0 0 120 80">
      <ellipse cx="60" cy="42" rx="50" ry="14" transform="rotate(-12 60 42)" />
      <circle cx="60" cy="40" r="17" className="f1" />
      <circle cx="104" cy="22" r="4" className="f2" />
    </svg>
  ),
  thresholds: (
    <svg viewBox="0 0 120 80">
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${18 + i * 9} 76 V${34 + i * 5} a${42 - i * 9} ${30 - i * 5} 0 0 1 ${84 - i * 18} 0 V76`} className={`l${i}`} />
      ))}
    </svg>
  ),
  picturebook: (
    <svg viewBox="0 0 120 80">
      <path d="M18 62 Q60 48 102 62 V24 Q60 10 18 24 Z" />
      <path d="M60 18 V56" />
      <circle cx="78" cy="10" r="5" className="f2" />
      <circle cx="90" cy="20" r="3" className="f1" />
    </svg>
  ),
  light: (
    <svg viewBox="0 0 120 80">
      <path d="M24 74 V38 a36 30 0 0 1 72 0 V74" className="glow" />
      <path d="M36 74 V42 a24 20 0 0 1 48 0 V74" />
    </svg>
  ),
}

function Inspiration() {
  return (
    <ol className="inspo">
      {INSPIRATION.map((it, i) => (
        <li key={it.id}>
          <div className="motif">{MOTIFS[it.id]}</div>
          <div>
            <h4>
              <span className="num">{String(i + 1).padStart(2, '0')}</span> {it.title}
            </h4>
            <p>{it.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function Variations() {
  const variant = useStore((s) => s.variant)
  const setVariant = useStore((s) => s.setVariant)
  const totals = useVariantTotals()
  return (
    <>
      <section className="reco">
        <p className="eyebrow">Our recommendation</p>
        <h3>{RECOMMENDATION.title}</h3>
        <ol>
          {RECOMMENDATION.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ol>
      </section>
      {VARIANTS.map((v) => {
        const c = clearances(v.id, DEFAULT_DIMS[v.id])
        return (
          <article key={v.id} className={`variant ${variant === v.id ? 'on' : ''}`}>
            <header>
              <span className="v-code">{v.code}</span>
              <div>
                <h4>
                  {v.name} {v.id === RECOMMENDED && <em className="vs-badge">Recommended</em>}
                </h4>
                <p className="kicker">{v.kicker}</p>
              </div>
              <button className="btn-ghost" onClick={() => setVariant(v.id)} disabled={variant === v.id}>
                {variant === v.id ? 'In view' : 'View in 3D'}
              </button>
            </header>
            <p>{v.summary}</p>
            <div className="v-cols">
              <div>
                <h5>Strengths</h5>
                <ul>
                  {v.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h5>Watch-outs</h5>
                <ul>
                  {v.watch.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
            <dl className="v-stats">
              <div>
                <dt>Overall W × H (approx., default dims)</dt>
                <dd>
                  {c.overallWidth.toFixed(1)} × {c.overallHeight.toFixed(2)} m
                  <small>
                    {ftIn(c.overallWidth)} × {ftIn(c.overallHeight)}
                  </small>
                </dd>
              </div>
              <div>
                <dt>Clear passage</dt>
                <dd>
                  {`${c.entryWidth.toFixed(1)} × ${c.designClearHeight.toFixed(2)} m`}
                  <small>{`${ftIn(c.entryWidth)} × ${ftIn(c.designClearHeight)}`}</small>
                </dd>
              </div>
              {HAS_BUDGET && (
                <div>
                  <dt>Est. cost</dt>
                  <dd>{formatLakh(totals[v.id])}</dd>
                </div>
              )}
            </dl>
          </article>
        )
      })}
    </>
  )
}

function Materials() {
  const hidden = useStore((s) => s.hidden)
  const toggleKind = useStore((s) => s.toggleKind)
  return (
    <>
      <h5 className="sub">Brand palette</h5>
      <div className="swatches">
        {BRAND_SWATCHES.map((s) => (
          <div key={s.hex} className="swatch">
            <i style={{ background: s.hex }} />
            <span>{s.name}</span>
            <code>{s.hex}</code>
          </div>
        ))}
      </div>
      <h5 className="sub">What it is made of</h5>
      <ul className="finishes">
        {FINISHES.map((f) => (
          <li key={f.id}>
            <span className={`chip finish-${f.finish}`} style={{ '--c1': f.hex, '--c2': f.hex2 || f.hex, '--c3': f.hex3 || f.hex }} />
            <div>
              <h4>{f.name}</h4>
              <p className="spec">{f.spec}</p>
              <p className="use">{f.use}</p>
            </div>
            <button className={`eye ${hidden[f.kind] ? 'off' : ''}`} onClick={() => toggleKind(f.kind)} title={hidden[f.kind] ? 'Show in model' : 'Hide in model'}>
              {hidden[f.kind] ? 'Hidden' : 'Shown'}
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function Fabrication() {
  const exploded = useStore((s) => s.exploded)
  const setExploded = useStore((s) => s.setExploded)
  const hidden = useStore((s) => s.hidden)
  const toggleKind = useStore((s) => s.toggleKind)
  const structureOnly = hidden.cladding && hidden.graphics && hidden.lettering
  const setStructureOnly = () => {
    const want = !structureOnly
    ;['cladding', 'graphics', 'lettering', 'sculpture'].forEach((k) => {
      if (!!useStore.getState().hidden[k] !== want) toggleKind(k)
    })
  }
  return (
    <>
      <div className="fab-actions">
        <button className={`btn-solid ${exploded ? 'on' : ''}`} onClick={() => setExploded(!exploded)}>
          {exploded ? 'Assemble' : 'Explode the model'}
        </button>
        <button className={`btn-ghost ${structureOnly ? 'on' : ''}`} onClick={setStructureOnly}>
          {structureOnly ? 'Show finishes' : 'Show structure only'}
        </button>
      </div>
      <ol className="steps">
        {FABRICATION.map((s) => (
          <li key={s.step}>
            <span className="num">{s.step}</span>
            <div>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="note">Materials follow the brief: aluminium hire truss and MS base frames, CNC ply/MDF, printed graphics, acrylic letters and LED strip. There are no animatronics, LED screens, complex steel or floating elements.</p>
    </>
  )
}

function Features() {
  return (
    <ol className="features">
      {KEY_FEATURES.map((f) => (
        <li key={f.n}>
          <span className="num">{f.n}</span>
          <h4>{f.title}</h4>
          <p>{f.text}</p>
        </li>
      ))}
    </ol>
  )
}

function CheckRow({ k }) {
  const ok = k.bool != null ? k.bool : k.range ? k.v >= k.range[0] - 1e-6 && k.v <= k.range[1] + 1e-6 : k.min != null ? k.v >= k.min - 1e-6 : k.v <= k.max + 1e-6
  const limit = k.limit ?? (k.range ? `${ftIn(k.range[0])}–${ftIn(k.range[1])}` : k.min != null ? `≥ ${fmt(k.min)}` : k.max != null ? `≤ ${ftIn(k.max)}` : '')
  return (
    <tr>
      <td>
        {k.label}
        {k.detail && <small className="check-detail">{k.detail}</small>}
      </td>
      <td className="mono">{k.text ?? both(k.v)}</td>
      <td className="mono dim">{limit}</td>
      <td>
        <span className={`status ${ok ? 'ok' : k.warn ? 'warn' : 'bad'}`}>{ok ? '✓ OK' : k.warn ? '— Not revised' : '✕ Check'}</span>
      </td>
    </tr>
  )
}

function Dimensions() {
  const variant = useStore((s) => s.variant)
  const d = useStore((s) => s.dims[s.variant])
  const setDim = useStore((s) => s.setDim)
  const resetDims = useStore((s) => s.resetDims)
  const measured = useStore((s) => s.measured)
  const c = clearances(variant, d)
  const lay = layoutFor(variant, d)
  const m = measured && measured.variant === variant ? measured : null
  const bad = c.envelope.filter((e) => !e.ok).map((e) => e.name)
  const checks = [        { label: 'Overall height, every part (layout)', v: c.overallHeight, max: SITE.maxHeight, detail: `Tallest: ${[...c.tops].sort((a, b) => b.top - a.top)[0].name}` },
        m && { label: 'Overall height, measured from the meshes', v: m.h, max: SITE.maxHeight },
        { label: 'Inner clear height (design)', v: c.designClearHeight, range: [SITE.minClearHeight, SITE.maxClearHeight] },
        { label: 'Lowest soffit across the clear width', v: c.clearHeight, min: c.designClearHeight },
        { label: 'Clear passage width (configurable)', v: c.entryWidth, min: SITE.minClearWidth, detail: 'Venue opening width not yet verified.' },
        { label: 'Nothing intrudes into the clear passage', bool: c.envelopeOk, text: c.envelopeOk ? `${c.envelope.length} elements checked` : `${bad.length} intrusion(s)`, limit: 'none', detail: bad.length ? bad.join(', ') : null },
        { label: 'Extension reaches the hall entrance line', bool: c.hallGap <= 0.2, text: `${(c.hallGap * 1000).toFixed(0)} mm gap`, limit: 'free-standing' },
        { label: 'Checking lanes & QR pedestals (round 1)', bool: true, text: '3 lanes, in front of the gateway', limit: 'outside the tunnel' },
        { label: 'Exit clear width', v: c.exitWidth, min: SITE.minExitWidth },
        { label: 'Exit headroom', v: c.exitHeadroom, min: SITE.minExitHeadroom },
      ].filter(Boolean)
  const key = [
        ['Overall height', c.overallHeight],
        ['Inner clear height', c.designClearHeight],
        ['Clear passage width', c.entryWidth],
        ...(variant === 'A'
          ? [['Front layer width', c.gatewayWidth]]
          : variant === 'C'
            ? [['Gate width (fascia)', c.gatewayWidth]]
            : [
                ['Ring diameter', 2 * lay.Ro],
                ['Gateway width incl. launch pads & orbit arcs', c.gatewayWidth],
              ]),
        [m ? 'Overall width incl. wings & exit (measured)' : 'Overall width incl. wings & exit', m ? m.w : c.overallWidth],
        ['Gateway front → hall entrance line', c.depth],
        [variant === 'A' ? 'Innermost layer extension (enclosed vault)' : variant === 'C' ? 'Gate opening extension (enclosed tunnel)' : 'Ring extension (enclosed round tunnel)', c.extensionLength],
        ...(variant === 'A'
          ? [
              ['Layer depth (thickness)', d.thickness],
              ['Layer spacing', d.layerSpacing],
              ['Telescoping step per side', d.layerStep],
              ['Layer band', d.band],
              ['Innermost layer opening (W × H)', 2 * lay.inner.innerHalf, lay.inner.innerPeak],
              ['Logo crest height at the centre', lay.crest.top - lay.crest.bottom],
              ['Logo letter height', lay.crest.logoLetter],
              ['Vault rib spacing (actual)', lay.vault.ribSpacing || 0],
              ['Vault outside (W × H)', 2 * lay.rib.outerHalf, lay.rib.outerPeak],
              ['Front plinth (W × D)', d.band + 0.36, d.thickness + 0.5],
            ]
          : variant === 'C'
            ? [
                ['Tower wrap (W × D × H)', d.towerWidth, d.towerWidth, lay.towerTop],
                ['Header truss underside', lay.headerY],
                ['Fascia (W × H)', lay.fasciaW, lay.fasciaH],
                ['Tunnel inside (W × H)', 2 * lay.tunnel.xi, lay.tunnel.yc],
                ['Tunnel outside (W × H)', 2 * (lay.tunnel.xo + lay.tunnel.rib.out), lay.tunnel.yr + lay.tunnel.rib.out],
                ['Tunnel frame spacing (actual)', lay.tunnel.frameSpacing],
                ['Porthole Ø', 2 * lay.tunnel.portholeR],
              ]
          : [
              ['Ring band', d.ringBand],
              ['Ring centre height', lay.cy],
              ['Ring depth', lay.ringT],
              ['Orbit arc radius', lay.orbit.R],
              ['Orbit arcs, front to back', 2 * lay.orbit.reach],
              ['Logo bridge (W × H)', 2 * lay.bridge.half, lay.bridge.h],
              ['Logo bridge underside', lay.bridge.bottom],
              ['Tunnel clear Ø (at the floor)', 2 * lay.tunnel.hoop.innerR, 2 * lay.tunnel.floorHalf],
              ['Tunnel hoop spacing (actual)', lay.tunnel.hoopSpacing || 0],
              ['Launch-pad plinth (W × D × H)', lay.pads.w, lay.pads.d, lay.pads.h],
            ]),
      ]
  return (
    <>
      <p className="note">Drag to resize the gateway. The model, the dimension strings, the quantities and the budget update together. All values are design assumptions from the model, not site survey data: the venue opening width and the hall door positions must be verified on the venue drawing.</p>
      <div className="sliders">
        {SLIDERS[variant].map((s) => (
          <label key={s.key} className="slider">
            <span className="s-label">{s.label}</span>
            <span className="s-val">{s.unit === '' ? d[s.key] : s.unit === '°' ? `${d[s.key]}°` : both(d[s.key])}</span>
            <input type="range" min={s.min} max={s.max} step={s.step} value={d[s.key]} onChange={(e) => setDim(s.key, Number(e.target.value))} />
          </label>
        ))}
      </div>
      <button className="btn-ghost" onClick={resetDims}>
        Reset to proposed dimensions
      </button>
      <h5 className="sub">Live checks</h5>
      <table className="checks">
        <tbody>
          {checks.map((k) => (
            <CheckRow key={k.label} k={k} />
          ))}
        </tbody>
      </table>
      {key.length > 0 && (
        <>
          <h5 className="sub">Key dimensions</h5>
          <table className="checks keydims">
            <tbody>
              {key.map(([label, ...vals]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className="mono">{vals.map((v) => fmt(v)).join(' × ')}</td>
                  <td className="mono dim">{vals.map((v) => ftIn(v)).join(' × ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <p className="note">
        {m ? `Model bounding box (measured): ${both(m.w)} wide × ${both(m.h)} high × ${both(m.d)} deep.` : `Overall ≈ ${both(c.overallWidth)} wide × ${both(c.depth)} deep.`} Toggle the dimension strings with the Dims button (D) in the front, side, three-quarter and top views.
      </p>
    </>
  )
}

function Assumptions() {
  return (
    <>
      <ol className="assume">
        {ASSUMPTIONS.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ol>
      <p className="disclaimer">{DISCLAIMER}</p>
      <h5 className="sub">Material visibility</h5>
      <p className="note">Use the layers button in the dock to hide any class of material: {KINDS.map((k) => k.label.toLowerCase()).join(', ')}.</p>
    </>
  )
}

const BODY = { concept: Concept, inspiration: Inspiration, variations: Variations, materials: Materials, fabrication: Fabrication, budget: BudgetPanel, features: Features, dimensions: Dimensions, assumptions: Assumptions }

export default function Chapters() {
  const panel = useStore((s) => s.panel)
  const setPanel = useStore((s) => s.setPanel)
  const closePanel = useStore((s) => s.closePanel)
  const ch = CHAPTERS.find((c) => c.id === panel)
  const Body = ch && BODY[ch.id]
  return (
    <>
      <nav className="rail" aria-label="Presentation chapters">
        {CHAPTERS.map((c) => (
          <button key={c.id} className={`rail-item ${panel === c.id ? 'on' : ''}`} onClick={() => setPanel(c.id)}>
            <span className="num">{c.n}</span>
            <span className="rail-title">{c.title}</span>
          </button>
        ))}
      </nav>
      {ch && (
        <aside className={`folio folio-${ch.id}`} key={ch.id}>
          <header className="folio-head">
            <span className="folio-n">{ch.n}</span>
            <h2>{ch.title}</h2>
            <button className="x" onClick={closePanel} aria-label="Close">
              ×
            </button>
          </header>
          <div className="folio-body">
            <Body />
          </div>
        </aside>
      )}
    </>
  )
}
