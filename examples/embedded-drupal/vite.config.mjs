import { defineConfig } from 'vite';

// Builds one plain script, dist/library-hours.js, that a CMS page can load
// with a <script> tag. The bundler is not the point of this example: webpack
// or any other works the same way, because the language is read when the
// script runs, not when it is built.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    lib: {
      entry: 'src/index.jsx',
      name: 'LibraryHours',
      formats: ['iife'],
      fileName: () => 'library-hours.js',
    },
  },
});
