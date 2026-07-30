import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Run via `netlify dev` (see root package.json) which proxies /api/* to the
// Netlify Function and serves this dev server for everything else — running
// `vite` directly here has no backend to talk to.
export default defineConfig({
  plugins: [react()],
})
