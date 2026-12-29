export default {
  locales: ['en', 'es'],
  extract: { input: ['src/**/*.jsx'], output: 'locales/{{language}}/{{namespace}}.json' },
  // Make a dropped or renamed {{placeholder}} in a translation fail the run.
  lint: { checkTranslationPlaceholders: 'error' },
};
