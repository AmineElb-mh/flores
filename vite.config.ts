import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Gehashte bundels apart van /assets (media uit public/), zodat ze immutable gecachet kunnen worden
    assetsDir: '_app',
  },
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
})
