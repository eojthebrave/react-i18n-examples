// OPTIONAL. Replaces components/LanguageSwitcher.js for path prefixes.
//
// The default switcher links to the same page with ?lang= added. This one
// links to the same page under another prefix: /about becomes /es/about.
// splitLang() takes the current prefix off first, so switching from Spanish
// to Russian does not produce /ru/es/about.
import React from 'react';
import { useTranslation } from 'react-i18next';

import { SUPPORTED_LANGS, LANG_NAMES } from '../lib/config';
import { splitLang } from '../lib/lang';
import { LocalizedLink } from '../lib/localized-nav';

// Links to the same page and query under the other language's prefix.
export default function LanguageSwitcher({ router }) {
  const { t, i18n } = useTranslation();
  const { url } = splitLang(router.asPath);

  return (
    <nav aria-label={t('language', 'Language')}>
      {SUPPORTED_LANGS.map(code =>
        code === i18n.language ? (
          <strong key={code}>{LANG_NAMES[code]} </strong>
        ) : (
          <LocalizedLink key={code} href={url} lang={code}>
            <a id={`lang-${code}`} lang={code} hrefLang={code}>
              {LANG_NAMES[code]}{' '}
            </a>
          </LocalizedLink>
        )
      )}
    </nav>
  );
}
