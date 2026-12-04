import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // `host: true` lets you open the dev server from your iPhone on the same Wi‑Fi.
  server: { host: true },
  preview: { host: true },
});
