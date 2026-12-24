import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { jsonContent } from './plugins/jsonContent.ts'
import { portfolioContent } from './plugins/portfolioContent.ts'

// https://vite.dev/config/
export default defineConfig({
  // User site (ELUCKTRON.github.io) is served from the domain root.
  base: '/',
  plugins: [portfolioContent(), jsonContent(), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
