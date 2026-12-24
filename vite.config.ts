import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Three.js важить близько 570 кБ, але завантажується лише після вибору 3D.
  build: { chunkSizeWarningLimit: 650 },
})
