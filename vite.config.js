import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project-site URL:
// https://sorokinartem870-boop.github.io/boya-study-platform/
export default defineConfig({
  plugins: [react()],
  base: '/boya-study-platform/',
});
