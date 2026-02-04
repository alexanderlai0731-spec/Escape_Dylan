import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 'base: "./"' ensures that all asset paths are relative, 
  // allowing the app to run in a subdirectory (like GitHub Pages).
  base: './',
  build: {
    // GitHub Pages can deploy directly from a /docs folder in the root.
    outDir: 'docs',
    emptyOutDir: true,
  },
});