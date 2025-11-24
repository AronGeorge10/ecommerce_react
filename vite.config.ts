import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

const apiTarget = process.env.VITE_PHP_HOST ?? 'http://localhost'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: `${apiTarget}/ecommerce_react`,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      },
    },
  },
})

