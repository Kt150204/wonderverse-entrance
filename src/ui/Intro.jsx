import { useStore } from '../state/store'
import { TITLE } from '../config/content'

export default function Intro() {
  const setPhase = useStore((s) => s.setPhase)
  return (
    <div className="intro">
      <div className="intro-veil" />
      <div className="intro-inner">
        <p className="intro-kicker">
          <span className="dot" /> {TITLE.event}
        </p>
        <h1 className="intro-title">
          <span className="t1">{TITLE.l1}</span>
          <span className="t2">{TITLE.l2}</span>
        </h1>
        <div className="intro-rule" />
        <p className="t3">{TITLE.l3}</p>
        <p className="intro-tagline">{TITLE.tagline}</p>
        <button className="intro-enter" onClick={() => setPhase('explore')} autoFocus>
          <span>Enter the Portal of Wonder</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </button>
        <p className="intro-hint">Three design variations · interactive 3D model</p>
      </div>
      <div className="intro-spectrum" aria-hidden="true">
        {['#101A42', '#F044A7', '#7545E8', '#286BFF', '#24D6C5', '#FFD43B', '#FF7043'].map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </div>
    </div>
  )
}
