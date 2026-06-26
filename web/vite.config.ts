import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// El frontend corre en :5173 y reenvía las llamadas /api al backend en :4123.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4123',
        changeOrigin: true,
      },
    },
  },
})
