import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Foto & dokumen mentah di root tidak perlu dipantau (bisa terkunci saat disalin)
    watch: { ignored: ['**/*.{jpg,jpeg,JPG,JPEG,png,PNG,heic,HEIC,pdf}', '!**/public/**'] },
  },
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ['gsap', 'lenis'],
        },
      },
    },
  },
})
