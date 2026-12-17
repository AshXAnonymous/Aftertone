import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  css: { postcss: { plugins: [] } },
  server: { watch: { ignored: ['**/.verification/**'] } },
  build: {
    rollupOptions: {
      output: { manualChunks: { framework: ['react', 'react-dom', 'react-router-dom'], charts: ['recharts'], motion: ['motion/react'] } },
    },
  },
})
