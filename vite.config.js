import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages uses a project subpath; the Android WebView loads bundled assets locally.
export default defineConfig({
  plugins: [react()],
  base: process.env.MOBILE_BUILD === 'true' ? './' : '/boya-study-platform/',
});
