// Reads the language of the Drupal page this app is embedded in.
//
// Drupal core puts both values on every page: drupalSettings.path.currentLanguage
// (for example "es") and drupalSettings.path.pathPrefix (for example "es/", or ""
// for the default language). <html lang> is the fallback when the app runs on a
// page without drupalSettings. On another CMS, <html lang> alone is enough.

const FALLBACK_LANGUAGE = 'en';

function drupalPath() {
  const settings = window.drupalSettings;

  return (settings && settings.path) || {};
}

export function getPageLanguage() {
  return drupalPath().currentLanguage
    || document.documentElement.getAttribute('lang')
    || FALLBACK_LANGUAGE;
}

// For links to other pages of the site, so they stay in the page's language:
// '/' + getPathPrefix() + 'library/holidays' gives /es/library/holidays.
export function getPathPrefix() {
  return drupalPath().pathPrefix || '';
}
