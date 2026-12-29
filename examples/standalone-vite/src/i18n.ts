import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';
import { resolveLang, langWasRequested, saveLangCookie, stripLangParam } from './lang';

// Written by "npm run i18n:extract"; one folder per language.
import en from '../locales/en/translation.json';
import es from '../locales/es/translation.json';
import ru from '../locales/ru/translation.json';

const applyToDocument = () => {
  document.documentElement.lang = i18n.resolvedLanguage ?? DEFAULT_LANG;
  document.title = i18n.t('title', 'Library hours');
};
i18n.on('languageChanged', applyToDocument);

const lang = resolveLang();

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es }, ru: { translation: ru } },
  lng: lang,
  supportedLngs: SUPPORTED_LANGS,
  fallbackLng: DEFAULT_LANG,
  // "extract --sync-all" empties a translation when its English changes.
  // Show the English for an empty string instead of nothing.
  returnEmptyString: false,
  // React escapes text already. Left on, names show codes such as &#39;.
  interpolation: { escapeValue: false },
  // The strings are bundled, so start straight away.
  initAsync: false,
});
applyToDocument();

// A supported ?lang= is a choice: remember it. A language guessed from the
// browser is not saved.
if (langWasRequested()) saveLangCookie(lang);
stripLangParam();

/** Used by the switcher. */
export const switchLanguage = (lng: string) => {
  i18n.changeLanguage(lng);
  saveLangCookie(lng);
};

export default i18n;
