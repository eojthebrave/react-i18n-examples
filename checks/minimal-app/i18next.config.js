// Settings for i18next-cli, cut down to the least that the three checks
// need. The fuller, commented version is in each example, for instance
// ../../examples/standalone-vite/i18next.config.mjs
//
// This file can be called .js because package.json here says
// "type": "module". In a package that does not, name it i18next.config.mjs
// or Node prints a warning on every command.
export default {
  // The first locale is the source language. One other language is enough
  // to show every check passing and failing.
  locales: ['en', 'es'],
  // Keep {{namespace}} in the output path: without it "extract" and "status"
  // disagree about the file's shape.
  extract: { input: ['src/**/*.jsx'], output: 'locales/{{language}}/{{namespace}}.json' },
  // Make a dropped or renamed {{placeholder}} in a translation fail the run.
  // Without this line it is only a warning, and the exit code stays 0.
  lint: { checkTranslationPlaceholders: 'error' },
};
