import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served as the GitHub Pages project site, so every asset lives under /agora-app/.
export default defineConfig({
  base: '/agora-app/',
  plugins: [react()],
})
