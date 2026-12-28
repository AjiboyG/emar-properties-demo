import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev uses the root path so previews work. The production build uses the
// GitHub Pages project base path for AjiboyG/emar-properties-demo.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/emar-properties-demo/' : '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
}));
