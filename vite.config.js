import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  // Use '/' during local development; use repo subpath (or env override) for GitHub Pages builds
  const base =
    command === 'serve'
      ? '/'
      : process.env.VITE_BASE_PATH || '/rapido_site/';

  return {
    plugins: [react()],
    base,
    server: {
      host: '127.0.0.1',
      port: 5173,
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
    },
  };
});
