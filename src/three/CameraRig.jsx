/**
 * Camera system: dimension-aware presets with smooth transitions (position, target and
 * field of view), slow intro orbit, and PNG screenshot export.
 */
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import { useStore } from '../state/store'
import { viewFor } from './views'

export default function CameraRig() {
  const ref = useRef()
  const fovTarget = useRef(32)
  const { camera, gl, size } = useThree()
  const view = useStore((s) => s.view)
  const viewNonce = useStore((s) => s.viewNonce)
  const variant = useStore((s) => s.variant)
  const phase = useStore((s) => s.phase)
  const shotNonce = useStore((s) => s.shotNonce)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const d = useStore.getState().dims[variant]
    const v = viewFor(phase === 'intro' ? 'intro' : view, variant, d, size.width / Math.max(1, size.height))
    fovTarget.current = v.fov
    c.setLookAt(...v.pos, ...v.target, true)
    // the top view looks straight down; keep the controls from flipping
    c.maxPolarAngle = view === 'top' ? 0.05 : Math.PI * 0.495
    c.minPolarAngle = 0
  }, [view, viewNonce, variant, phase, size.width, size.height])

  useEffect(() => {
    if (!shotNonce) return
    requestAnimationFrame(() => {
      const url = gl.domElement.toDataURL('image/png')
      const a = document.createElement('a')
      const st = useStore.getState()
      const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
      a.download = `Wonderverse_Entrance_${st.variant}_${st.view}_${stamp}.png`
      a.href = url
      a.click()
    })
  }, [shotNonce, gl])

  useFrame((_, dt) => {
    const c = ref.current
    if (useStore.getState().phase === 'intro' && c) c.rotate(dt * 0.035, 0, true)
    const f = fovTarget.current
    if (Math.abs(camera.fov - f) > 0.01) {
      camera.fov += (f - camera.fov) * (1 - Math.exp(-dt * 3.2))
      camera.updateProjectionMatrix()
    }
  })

  return (
    <CameraControls
      ref={ref}
      makeDefault
      smoothTime={0.7}
      minDistance={1.2}
      maxDistance={160}
      maxPolarAngle={Math.PI * 0.495}
      dollySpeed={0.6}
      truckSpeed={1.4}
    />
  )
}
