// The language switcher: one button per language, shown on every page.
//
// In a browser-only app the switch happens in place. switchLanguage() tells
// i18next, i18next tells every component that uses useTranslation(), and
// the page redraws in the new language. No reload, and the visitor stays
// where they were. The choice is saved to the cookie at the same time.
//
// They are buttons, not links, because they do something on this page and
// do not go to another address.
//
// The server-rendered example works differently: its switcher is plain
// links with ?lang=. See ../standalone-next9/components/LanguageSwitcher.js
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGS, LANG_NAMES } from './config';
import { switchLanguage } from './i18n';

export default function LanguageSwitcher() {
  // Calling useTranslation() also subscribes this component to language
  // changes. That is why the bold name moves when a button is pressed.
  const { t, i18n } = useTranslation();
  return (
    <nav aria-label={t('language', 'Language')}>
      {SUPPORTED_LANGS.map((lng) =>
        lng === i18n.resolvedLanguage ? (
          // The current language. lang tells a screen reader to say
          // "Español" as Spanish, not as English.
          <strong key={lng} lang={lng} aria-current="true">
            {LANG_NAMES[lng]}{' '}
          </strong>
        ) : (
          // The names come from src/config.ts and are not translated.
          <button key={lng} type="button" lang={lng} data-lang={lng} onClick={() => switchLanguage(lng)}>
            {LANG_NAMES[lng]}
          </button>
        )
      )}
    </nav>
  );
}
