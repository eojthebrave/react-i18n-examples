// Reads the language of the CMS page this app is embedded in.
//
// This is the whole "language rule" of an embedded app: ask the page. There
// is no ?lang=, no cookie and no look at the browser's settings. The CMS has
// already decided the language of the page, using its own rules, and drawn
// everything around the app in it. An app that decided for itself could end
// up as an English box in a Spanish page.
//
// This file has no dependency on i18next or React. It can be copied into an
// app as it is.
//
// For comparison, the rule a standalone app needs is lib/lang.js in
// ../standalone-next9 and src/lang.ts in ../standalone-vite. The reasoning
// is in ../../docs/choosing-the-language.md
//
// Where the two values come from:
//
// Drupal core puts both values on every page: drupalSettings.path.currentLanguage
// (for example "es") and drupalSettings.path.pathPrefix (for example "es/", or ""
// for the default language). <html lang> is the fallback when the app runs on a
// page without drupalSettings. On another CMS, <html lang> alone is enough.

// Used when the page gives no hint at all. It should be the language the
// English text in the code is written in.
const FALLBACK_LANGUAGE = 'en';

// drupalSettings is a global object Drupal writes into the page. Read it
// defensively: on a page from another system it does not exist.
function drupalPath() {
  const settings = window.drupalSettings;

  return (settings && settings.path) || {};
}

// The page's language code. drupalSettings comes first because it is
// Drupal's own statement of the page's language; <html lang> is set by the
// theme and is the next best source.
//
// The value is passed on as it is, even when this app has no file for it.
// i18next then falls back to English: see shownLanguage() in src/i18n.js.
export function getPageLanguage() {
  return drupalPath().currentLanguage
    || document.documentElement.getAttribute('lang')
    || FALLBACK_LANGUAGE;
}

// For links to other pages of the site, so they stay in the page's language:
// '/' + getPathPrefix() + 'library/holidays' gives /es/library/holidays.
//
// Without this, a link written as /library/holidays takes a visitor on a
// Spanish page to the English version of the next one. Drupal adds the
// prefix to links it draws itself, but it cannot see links inside the app.
export function getPathPrefix() {
  return drupalPath().pathPrefix || '';
}
