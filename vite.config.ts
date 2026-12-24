import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Повна адреса сайту потрібна лише картці посилання. На GitHub її передає pages.yml.
process.env.VITE_SITE_URL ??= 'http://localhost:4173'

export default defineConfig({
  // Відносні адреси: на GitHub Pages сайт лежить у підпапці з назвою репозиторію.
  base: './',
  plugins: [react()],
  // Three.js важить близько 570 кБ, але завантажується лише після вибору 3D.
  build: { chunkSizeWarningLimit: 650 },
})
