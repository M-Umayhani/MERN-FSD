import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Put your own Render URL here (no slash at the end)
const BACKEND = 'https://mern-fsd-41kt.onrender.com'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
})
