import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1500
  },
  // Testes do motor do Card Brawl (TypeScript puro, sem DOM)
  test: {
    include: ['src/games/card-brawl/engine/**/*.test.ts'],
    environment: 'node'
  }
})
