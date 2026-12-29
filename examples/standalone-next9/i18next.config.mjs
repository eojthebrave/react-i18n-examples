// Settings for i18next-cli, the command-line tool that does two jobs here:
//
//   1. "extract" reads the code, finds every t() call and <Trans>, and writes
//      the strings to JSON files (npm run i18n:extract).
//   2. Three commands compare the code with those files and fail when they
//      disagree (npm run i18n:check, which runs check.sh).
//
// The tool is a development dependency only. Nothing in this file reaches the
// visitor's browser. The settings the running app uses are in lib/config.js
// and lib/i18n.js.
//
// The same file, with a different "input", is in the other two examples.
// More: ../../checks/README.md
export default {
  // The languages the tool writes a file for. The first one is the source
  // language: its file is generated from the English text in the code, and
  // every other language is compared against it.
  //
  // To add a language, add its code here AND in lib/config.js, run
  // "npm run i18n:extract" to create its file, translate that file, and
  // import it in lib/i18n.js. Three places, because the tool, the language
  // rule and the bundle each need to know. See ../../docs/first-translation.md
  locales: ['en', 'es', 'ru'],
  extract: {
    // Where to look for text. Only files matched here are read, so a string
    // in a folder that is not listed is never extracted and never checked.
    input: ['pages/**/*.js', 'components/**/*.js'],
    // Where to write: one folder per language, one file per namespace. A
    // namespace is i18next's word for a group of strings; this app has one,
    // the default, called "translation".
    //
    // Keep {{namespace}} in the path even with a single namespace. Without
    // it "extract" writes one shape of file and "status" expects another,
    // and "status" then reports every string as missing.
    output: 'locales/{{language}}/{{namespace}}.json',
  },
  // "lint" compares each translation with the English: the same
  // {{placeholders}} and the same numbered tags (<1>...</1>) must be there.
  // By default a mismatch is only a warning and the command still exits
  // with 0, so a pull request would pass. 'error' makes it fail.
  lint: { checkTranslationPlaceholders: 'error' },
};
