import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  // `npm run api` (repo root) serves the Mongoose-backed API on :4000.
  server: { proxy: { '/api': 'http://127.0.0.1:4000' } },
  test: { include: ['test/**/*.test.js'] },
});
