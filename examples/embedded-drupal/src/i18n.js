// Translation set-up: one i18next instance, started with the language of the
// page this app is embedded in. The page's language always wins: there is no
// language switcher, no cookie and no ?lang= in the app.
//
// The string files are bundled into the script, so start-up is synchronous,
// nothing is fetched, and i18next.t() is safe to call from any render().
// A page language with no file here (for example "fr") falls back to English.

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getPageLanguage } from './pageLanguage';

// Written by "npm run i18n:extract"; one folder per language.
import en from '../locales/en/translation.json';
import es from '../locales/es/translation.json';
import ru from '../locales/ru/translation.json';

i18next.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    es: { translation: es },
    ru: { translation: ru },
  },
  lng: getPageLanguage(),
  fallbackLng: 'en',
  initImmediate: false, // start synchronously; the strings are already here
  // "extract --sync-all" empties a translation when its English changes.
  // Show the English for an empty string instead of nothing.
  returnEmptyString: false,
  // React escapes text already. Left on, names show codes such as &#39;.
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

// The language the app really shows: the page's, or English when there is no
// file for the page's language.
export function shownLanguage() {
  return i18next.languages.find(code => i18next.hasResourceBundle(code, 'translation')) || 'en';
}

export default i18next;
