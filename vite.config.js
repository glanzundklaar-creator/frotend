import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Three separate pages: the public website, the tablet app and the administration.
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: ['index.html', 'tablet.html', 'verwaltung.html'] } },
})
