// OPTIONAL. Replaces src/LanguageSwitcher.tsx for a prefix in front of hash
// routing.
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGS, LANG_NAMES } from './config';
import { prefixFor } from './lang';

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  // The router's location is the route inside the hash; the link carries it
  // to the other prefix. Following it is a full page load.
  const { pathname, search } = useLocation();
  return (
    <nav aria-label={t('language', 'Language')}>
      {SUPPORTED_LANGS.map((lng) =>
        lng === i18n.resolvedLanguage ? (
          <strong key={lng} lang={lng} aria-current="true">
            {LANG_NAMES[lng]}{' '}
          </strong>
        ) : (
          <a key={lng} lang={lng} hrefLang={lng} data-lang={lng} href={`${prefixFor(lng)}#${pathname}${search}`}>
            {LANG_NAMES[lng]}{' '}
          </a>
        )
      )}
    </nav>
  );
}
