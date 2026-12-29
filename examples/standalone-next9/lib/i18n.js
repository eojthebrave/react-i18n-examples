import i18next from 'i18next';

import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';

// Written by "npm run i18n:extract"; one folder per language.
import en from '../locales/en/translation.json';
import es from '../locales/es/translation.json';
import ru from '../locales/ru/translation.json';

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
 * is one shared instance with one language for everybody.
 */
export function makeI18n(lang) {
  const instance = i18next.createInstance();

  instance.init({
    lng: lang,
    fallbackLng: DEFAULT_LANG,
    supportedLngs: SUPPORTED_LANGS,
    resources: RESOURCES,
    // "extract --sync-all" empties a translation when its English changes.
    // Show the English for an empty string instead of nothing.
    returnEmptyString: false,
    // React escapes text already. Left on, names show codes such as &#39;.
    interpolation: { escapeValue: false },
    initImmediate: false,
    react: { useSuspense: false },
  });

  return instance;
}
