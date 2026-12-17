import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// The public build is locked to the design-only view: the full interface (texts, budget, presentation)
// is not compiled into it at all. `npm run dev` and `npm run build:full` keep the full interface.
export default defineConfig(({ command, mode }) => {
  const locked = command === 'build' && mode !== 'full'
  const ui = locked ? './src/ui/LockedUI.jsx' : './src/ui/FullUI.jsx'
  return {
    // relative base: the same build works at a domain root or a sub-path (e.g. GitHub Pages)
    base: './',
    plugins: [react()],
    define: { __SITE_LOCKED__: JSON.stringify(locked) },
    resolve: { alias: { '@interface': fileURLToPath(new URL(ui, import.meta.url)) } },
    server: { port: 5174, open: false },
    build: { chunkSizeWarningLimit: 2200 },
  }
})
