// Translation set-up: one i18next instance, started with the language of the
// page this app is embedded in. The page's language always wins: there is no
// language switcher, no cookie and no ?lang= in the app.
//
// i18next is the library that looks strings up. react-i18next connects it to
// React, so components can call useTranslation().
//
// The string files are bundled into the script, so start-up is synchronous,
// nothing is fetched, and i18next.t() is safe to call from any render().
// A page language with no file here (for example "fr") falls back to English.
//
// Bundling also means the script does not need to know its own address. A
// CMS may move or combine script files, and a script that fetched its
// string files by address could then look in the wrong place. (That is the
// reasoning; it was not tried.)
//
// One shared instance is right here, because the script runs in one
// visitor's browser. A server-rendered app is different: compare lib/i18n.js
// in ../standalone-next9. The browser-only standalone version of this file
// is src/i18n.ts in ../standalone-vite.

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getPageLanguage } from './pageLanguage';

// Written by "npm run i18n:extract"; one folder per language.
import en from '../locales/en/translation.json';
import es from '../locales/es/translation.json';
import ru from '../locales/ru/translation.json';

// initReactI18next registers this object with react-i18next, so components
// find it without a provider around the app.
i18next.use(initReactI18next).init({
  // i18next wants: language, then namespace, then the strings. "translation"
  // is the default namespace, and the name of the JSON file.
  resources: {
    en: { translation: en },
    es: { translation: es },
    ru: { translation: ru },
  },
  // Whatever the page says, even a language there is no file for.
  lng: getPageLanguage(),
  // Where to look when the page's language has no file, or no text for one
  // key. This is what turns a French page into an English app.
  fallbackLng: 'en',
  initImmediate: false, // start synchronously; the strings are already here
  // "extract --sync-all" empties a translation when its English changes.
  // Show the English for an empty string instead of nothing. Without this
  // line i18next 23 treats "" as a real translation and the page shows a
  // blank where the text should be.
  returnEmptyString: false,
  // i18next can escape the values put into {{placeholders}} so they cannot
  // inject HTML. React already escapes everything it renders. With both on,
  // a name such as O'Neil shows as O&#39;Neil.
  interpolation: { escapeValue: false },
  // Suspense is React's way of waiting for something to load. Nothing loads
  // here.
  react: { useSuspense: false },
});

// The language the app really shows: the page's, or English when there is no
// file for the page's language.
//
// i18next.languages is the list it will try, in order: for a French page,
// "fr" then "en". The first one that has strings is what the visitor reads.
// src/index.jsx needs to know this, to label the app's box correctly.
export function shownLanguage() {
  return i18next.languages.find(code => i18next.hasResourceBundle(code, 'translation')) || 'en';
}

export default i18next;
