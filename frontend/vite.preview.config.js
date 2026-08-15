// Used when serving the built app with `vite preview` inside Docker.
// It forwards /api to the backend.

export default {
  preview: {
    host: true,
    port: 5173,
    allowedHosts: true,

    proxy: {
      '/api': {
        target: 'http://backend:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
};
