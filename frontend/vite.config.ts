import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': `${import.meta.dirname}/src`,
      '@components': `${import.meta.dirname}/src/components`,
      '@pages': `${import.meta.dirname}/src/pages`,
      '@hooks': `${import.meta.dirname}/src/hooks`,
      '@services': `${import.meta.dirname}/src/services`,
      '@data': `${import.meta.dirname}/src/data`,
      '@types': `${import.meta.dirname}/src/types`,
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) return 'vendor'
          if (id.includes('node_modules/react-router')) return 'router'
          if (id.includes('node_modules/@tanstack')) return 'query'
        },
      },
    },
  },
})
