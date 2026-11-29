import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Gehashte bundels apart van /assets (media uit public/), zodat ze immutable gecachet kunnen worden
    assetsDir: '_app',
    // De 3D-chunk (three.js, ±250 KB gzip) laadt apart en alleen in de configurator.
    chunkSizeWarningLimit: 1000,
  },
  test: {
    include: ['src/**/*.test.ts', 'api/**/*.test.ts'],
    environment: 'node',
  },
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
})
