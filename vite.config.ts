import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the project site under /agora-app/, so every asset lives there.
// Vercel serves the site at the domain root and sets VERCEL during its builds, so there the base is /.
export default defineConfig({
  base: process.env.VERCEL ? '/' : '/agora-app/',
  plugins: [react()],
})
