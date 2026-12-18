import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Locally the Vite dev server forwards /api to Express
const BACKEND = 'http://localhost:5000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
})
