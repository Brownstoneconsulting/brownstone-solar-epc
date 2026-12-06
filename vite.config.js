import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configured with relative base './' for seamless GitHub Pages hosting alongside HashRouter
export default defineConfig({
  base: './',
  plugins: [react()],
});
