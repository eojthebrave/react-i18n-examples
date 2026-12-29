// Settings for i18next-cli: string extraction and the checks in check.sh.
export default {
  // The first locale is the source language. To add a language: add its code
  // here and in src/config.ts, run "npm run i18n:extract", translate the new
  // file, and import it in src/i18n.ts.
  locales: ['en', 'es', 'ru'],
  extract: {
    input: ['src/**/*.{ts,tsx}'],
    // One folder per language. Keep {{namespace}} in the path: without it
    // "extract" and "status" disagree about the file's shape.
    output: 'locales/{{language}}/{{namespace}}.json',
  },
  // Make a dropped or renamed {{placeholder}} or <1>tag</1> in a translation
  // fail the run instead of only warning.
  lint: { checkTranslationPlaceholders: 'error' },
};
