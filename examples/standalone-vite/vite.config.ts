import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The build settings. Translation needs nothing here: the string files are
// ordinary JSON imports (see src/i18n.ts), and Vite bundles them like any
// other module. The one setting below is here because it matters if you
// later choose path prefixes.
export default defineConfig({
  // Relative asset addresses, common for apps on static hosting with hash
  // routing. This must change if you add path prefixes such as /es/:
  // see ../path-prefix/README.md.
  base: './',
  plugins: [react()],
});
