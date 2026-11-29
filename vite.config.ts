import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // Set BASE_PATH to "/<repo-name>/" when building for a GitHub Pages project site.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
});
