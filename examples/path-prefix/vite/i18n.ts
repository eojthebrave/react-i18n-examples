// OPTIONAL. Replaces src/i18n.ts for either prefix variant: the language
// comes from the path, and there is no cookie and no ?lang=.
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';
import { langFromPath } from './lang';

import en from '../locales/en/translation.json';
import es from '../locales/es/translation.json';
import ru from '../locales/ru/translation.json';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es }, ru: { translation: ru } },
  lng: langFromPath(),
  supportedLngs: SUPPORTED_LANGS,
  fallbackLng: DEFAULT_LANG,
  returnEmptyString: false,
  interpolation: { escapeValue: false },
  initAsync: false,
});

document.documentElement.lang = i18n.resolvedLanguage ?? DEFAULT_LANG;
document.title = i18n.t('title', 'Library hours');

export default i18n;
