// The language switcher: one link per language, shown on every page.
//
// It has no logic of its own. Each link is the current page with ?lang=
// added. Following it goes through the ordinary rule in lib/lang.js, where
// ?lang= is step 1, and pages/_app.js saves the choice to the cookie. So the
// switcher, a link from another site and a bookmarked address all work the
// same way, and there is only one path to test.
//
// The browser-only example cannot do that, because it has no server. See
// ../standalone-vite/src/LanguageSwitcher.tsx, which changes the language in
// place.
import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import { SUPPORTED_LANGS, LANG_NAMES, LANG_PARAM } from '../lib/config';

// Links to the same page and query with ?lang= set. _app's getInitialProps
// sees ?lang=, saves the cookie and renders in that language, whether the
// link is followed in the browser or loaded from the server.
export default function LanguageSwitcher({ router }) {
  // i18n is the i18next object for this request; i18n.language is the
  // language now showing.
  const { t, i18n } = useTranslation();

  return (
    <nav aria-label={t('language', 'Language')}>
      {SUPPORTED_LANGS.map(code =>
        code === i18n.language ? (
          <strong key={code}>{LANG_NAMES[code]} </strong>
        ) : (
          // Keep the rest of the query (the chosen day), so switching
          // language does not lose the visitor's place.
          <Link
            key={code}
            href={{
              pathname: router.pathname,
              query: { ...router.query, [LANG_PARAM]: code },
            }}
          >
            {/* lang tells a screen reader to say "Español" as Spanish, not
                as English. hrefLang says what language the link leads to.
                The names come from lib/config.js and are not translated. */}
            <a id={`lang-${code}`} lang={code} hrefLang={code}>
              {LANG_NAMES[code]}{' '}
            </a>
          </Link>
        )
      )}
    </nav>
  );
}
