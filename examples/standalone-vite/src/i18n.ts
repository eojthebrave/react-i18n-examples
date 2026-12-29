// The translation set-up. This file runs once, when the script starts, and
// does everything the app needs before it draws anything:
//
//   1. asks the rule in src/lang.ts which language to use
//   2. starts i18next in that language, with the strings
//   3. sets <html lang> and the page title
//   4. saves the choice, if the address made one, and tidies the address
//
// i18next is the library that looks strings up. react-i18next connects it to
// React, so components can call useTranslation().
//
// A browser-only app can use one shared i18next object, as here, because the
// script only ever runs for one visitor. A server-rendered app cannot:
// compare lib/i18n.js in ../standalone-next9. The embedded version of this
// file is src/i18n.js in ../embedded-drupal.
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';
import { resolveLang, langWasRequested, saveLangCookie, stripLangParam } from './lang';

// The string files, written by "npm run i18n:extract"; one folder per
// language. Importing them puts every language into the script the visitor
// downloads. That keeps start-up simple: nothing to fetch, nothing to wait
// for. With many languages, loading one file per language becomes worth it
// (see ../../docs/troubleshooting.md, "Size").
import en from '../locales/en/translation.json';
import es from '../locales/es/translation.json';
import ru from '../locales/ru/translation.json';

// There is no server to write <html lang> or <title>, so the script does it,
// now and again each time the language changes. <html lang> tells screen
// readers which voice to use. Until this runs, the page says lang="en",
// which is what index.html contains.
const applyToDocument = () => {
  // resolvedLanguage is the language i18next is really using, after any
  // fallback. It can differ from the one that was asked for.
  document.documentElement.lang = i18n.resolvedLanguage ?? DEFAULT_LANG;
  document.title = i18n.t('title', 'Library hours');
};
i18n.on('languageChanged', applyToDocument);

const lang = resolveLang();

// initReactI18next registers this object with react-i18next, so components
// find it without a provider around the app.
i18n.use(initReactI18next).init({
  // i18next wants: language, then namespace, then the strings. "translation"
  // is the default namespace, and the name of the JSON file.
  resources: { en: { translation: en }, es: { translation: es }, ru: { translation: ru } },
  lng: lang,
  supportedLngs: SUPPORTED_LANGS,
  // Where to look when the current language has no text for a key.
  fallbackLng: DEFAULT_LANG,
  // "extract --sync-all" empties a translation when its English changes.
  // Show the English for an empty string instead of nothing.
  returnEmptyString: false,
  // i18next can escape the values put into {{placeholders}} so they cannot
  // inject HTML. React already escapes everything it renders. With both on,
  // a name such as O'Neil shows as O&#39;Neil.
  interpolation: { escapeValue: false },
  // The strings are bundled, so start straight away. src/main.tsx renders
  // the app on its next line and needs the strings to be ready.
  initAsync: false,
});
applyToDocument();

// A supported ?lang= is a choice: remember it. A language guessed from the
// browser is not saved. A guess that was saved would look like a choice on
// the next visit.
if (langWasRequested()) saveLangCookie(lang);
// Then take ?lang= out of the address. The reason is in src/lang.ts.
stripLangParam();

/**
 * Used by the switcher. changeLanguage() makes every component that called
 * useTranslation() draw itself again in the new language, with no reload.
 */
export const switchLanguage = (lng: string) => {
  i18n.changeLanguage(lng);
  saveLangCookie(lng);
};

export default i18n;
