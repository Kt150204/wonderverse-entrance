import { useEffect } from 'react'
import { useStore } from '../state/store'
import Intro from './Intro'
import TopBar from './TopBar'
import Chapters from './Chapters'
import ViewStrip from './ViewStrip'
import Dock from './Dock'
import ComponentCard from './ComponentCard'
import TitleBlock from './TitleBlock'
import Presentation, { useSlides } from './Presentation'
import DesignNav from './DesignNav'

/** Shortcuts of the full interface: intro, design-only toggle, presentation, dimensions, Escape. */
function useFullShortcuts() {
  const slides = useSlides()
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, select')) return
      const st = useStore.getState()
      if (st.phase === 'intro') {
        if (e.key === 'Enter') st.setPhase('explore')
        return
      }
      const k = e.key.toLowerCase()
      if (k === 't') return st.setDesignOnly(!st.designOnly)
      if (st.designOnly) return
      if (k === 'p') st.setPresentation(!st.presentation)
      else if (k === 'd') st.setShowDims(!st.showDims)
      else if (e.key === 'Escape') {
        if (st.presentation) st.setPresentation(false)
        else if (st.menu) st.setMenu(null)
        else if (st.selected) st.select(null)
        else st.closePanel()
      } else if (st.presentation && (e.key === 'ArrowRight' || e.key === ' ')) {
        e.preventDefault()
        slides.next()
      } else if (st.presentation && e.key === 'ArrowLeft') slides.prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [slides])
}

/** Full presentation interface (local development and `npm run build:full` only). */
export default function FullUI() {
  const phase = useStore((s) => s.phase)
  const presentation = useStore((s) => s.presentation)
  const designOnly = useStore((s) => s.designOnly)
  useFullShortcuts()
  if (designOnly) return <DesignNav />
  if (phase === 'intro') return <Intro />
  if (presentation) return <Presentation />
  return (
    <>
      <TopBar />
      <Chapters />
      <ViewStrip />
      <Dock />
      <ComponentCard />
      <TitleBlock />
    </>
  )
}
