import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Both servers forward /api to the Go backend, stripping the /api prefix
//
//   server.proxy  → npm run dev (local dev on :5173) → backend on localhost:8080
//   preview.proxy → npm run preview → backend on the compose/Kubernetes network
export default defineConfig({
  plugins: [react()],

  server: {
    host: true,
    port: 5173,

    // Allow requests coming through the AWS Load Balancer / Envoy Gateway
    allowedHosts: [
      'aacdba0f6535a4cfe83707d5f232ce0a-1870775838.us-west-2.elb.amazonaws.com'
    ],

    proxy: {
      '/api': {
        target: 'http://backend:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },

  preview: {
    proxy: {
      '/api': {
        target: 'http://backend:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },

  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    css: false,
  },
});
