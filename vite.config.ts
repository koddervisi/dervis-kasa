import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE || '/dervis-kasa/',
  server: {
    port: 5122,
    strictPort: true,
  },
  preview: {
    port: 5122,
    strictPort: true,
  },
  plugins: [react(), tailwindcss()],
});
