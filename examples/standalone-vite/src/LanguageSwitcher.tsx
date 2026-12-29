import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGS, LANG_NAMES } from './config';
import { switchLanguage } from './i18n';

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  return (
    <nav aria-label={t('language', 'Language')}>
      {SUPPORTED_LANGS.map((lng) =>
        lng === i18n.resolvedLanguage ? (
          <strong key={lng} lang={lng} aria-current="true">
            {LANG_NAMES[lng]}{' '}
          </strong>
        ) : (
          <button key={lng} type="button" lang={lng} data-lang={lng} onClick={() => switchLanguage(lng)}>
            {LANG_NAMES[lng]}
          </button>
        )
      )}
    </nav>
  );
}
