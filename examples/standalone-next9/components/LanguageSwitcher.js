import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import { SUPPORTED_LANGS, LANG_NAMES, LANG_PARAM } from '../lib/config';

// Links to the same page and query with ?lang= set. _app's getInitialProps
// sees ?lang=, saves the cookie and renders in that language, whether the
// link is followed in the browser or loaded from the server.
export default function LanguageSwitcher({ router }) {
  const { t, i18n } = useTranslation();

  return (
    <nav aria-label={t('language', 'Language')}>
      {SUPPORTED_LANGS.map(code =>
        code === i18n.language ? (
          <strong key={code}>{LANG_NAMES[code]} </strong>
        ) : (
          <Link
            key={code}
            href={{
              pathname: router.pathname,
              query: { ...router.query, [LANG_PARAM]: code },
            }}
          >
            <a id={`lang-${code}`} lang={code} hrefLang={code}>
              {LANG_NAMES[code]}{' '}
            </a>
          </Link>
        )
      )}
    </nav>
  );
}
