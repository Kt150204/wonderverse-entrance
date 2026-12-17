import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/600.css'
import '@fontsource/unbounded/800.css'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/600.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/fredoka/700.css'
import './styles/app.css'
import App from './App'

// Public build: every address shows the design-only view, under the one shared link (…/?design).
// eslint-disable-next-line no-undef
if (__SITE_LOCKED__) {
  const url = new URL(location.href)
  if (url.search !== '?design' || url.hash) history.replaceState(null, '', url.pathname.replace(/index\.html$/, '') + '?design')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
