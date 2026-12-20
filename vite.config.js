import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The 3D chunk (three.js + R3F + drei) is lazy-loaded only on the home hero.
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Long-term-cacheable vendor chunks, separate from app code.
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
