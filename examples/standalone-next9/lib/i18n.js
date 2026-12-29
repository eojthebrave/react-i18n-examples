// The translation set-up: makes the i18next object that turns a key into
// text in one language.
//
// i18next is the library that looks strings up. react-i18next connects it to
// React: <I18nextProvider> in pages/_app.js hands the object made here to
// every component, and useTranslation() or <Translation> reads it back.
//
// The one thing to take from this file: a server-rendered app needs a NEW
// i18next object for every request. See makeI18n() below.
//
// The matching files in the other examples are src/i18n.ts in
// ../standalone-vite and src/i18n.js in ../embedded-drupal. They can use a
// single shared object, because they only ever run in one visitor's browser.
import i18next from 'i18next';

import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';

// The string files, written by "npm run i18n:extract"; one folder per
// language. Importing them puts every language into the script the visitor
// downloads. That keeps start-up simple: nothing to fetch, nothing to wait
// for. With many languages, loading one file per language becomes worth it
// (see ../../docs/troubleshooting.md, "Size").
import en from '../locales/en/translation.json';
import es from '../locales/es/translation.json';
import ru from '../locales/ru/translation.json';

// i18next wants: language, then namespace, then the strings. "translation"
// is the default namespace, and the name of the JSON file.
const RESOURCES = {
  en: { translation: en },
  es: { translation: es },
  ru: { translation: ru },
};

/**
 * Returns a NEW i18next instance each time. The server calls this once per
 * request, so no language is shared between two visitors' requests. The
 * strings are bundled and initImmediate is off, so the instance is ready
 * straight away.
 *
 * Do not import i18next and call i18next.t() in a server-rendered app: that
 * is one shared instance with one language for everybody. One Node process
 * answers many visitors at once. If a Spanish request sets the shared
 * language while an English page is still being built, the English visitor
 * gets Spanish text. It happens only under load, so it is easy to miss in
 * testing. test/prove.js sends 30 overlapping requests to check for it.
 */
export function makeI18n(lang) {
  const instance = i18next.createInstance();

  instance.init({
    // The language for this request, already decided by resolveLang().
    lng: lang,
    // Where to look when the current language has no text for a key.
    fallbackLng: DEFAULT_LANG,
    supportedLngs: SUPPORTED_LANGS,
    resources: RESOURCES,
    // "extract --sync-all" empties a translation when its English changes.
    // Show the English for an empty string instead of nothing. Without this
    // line i18next 23 treats "" as a real translation and the page shows a
    // blank where the text should be.
    returnEmptyString: false,
    // i18next can escape the values put into {{placeholders}} so they cannot
    // inject HTML. React already escapes everything it renders. With both
    // on, a name such as O'Neil shows as O&#39;Neil.
    interpolation: { escapeValue: false },
    // Start synchronously: the instance must be ready before the first
    // render. Because the strings are passed in above, i18next 23 already
    // starts this way (read in its source). The line states the intent.
    initImmediate: false,
    // Suspense is React's way of waiting for something to load. Nothing
    // loads here, and React 16 cannot use it while rendering on the server.
    react: { useSuspense: false },
  });

  return instance;
}
