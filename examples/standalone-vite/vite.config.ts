import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset addresses, common for apps on static hosting with hash
  // routing. This must change if you add path prefixes such as /es/:
  // see ../path-prefix/README.md.
  base: './',
  plugins: [react()],
});
