import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    // Exclude security-audit skill tests (they use CJS test runner, not vitest)
    exclude: [
      '**/node_modules/**',
      '**/.agents/**',
      '**/dist/**',
    ],
  },
});
