// OPTIONAL. New file lib/localized-nav.js for path prefixes.
//
// This file is the real price of path prefixes on Next 9. The default
// approach (../standalone-next9) has nothing like it, because there the
// language is not in the address and links need no change at all.
import React from 'react';
import Link from 'next/link';
import Router, { useRouter } from 'next/router';

import { splitLang, withLang } from './lang';

// Next 9 has no language routing. Pages exist once (/about); the language
// prefix only exists in the address bar. So every navigation in the browser
// has to give Next both the page address (href) and the prefixed address
// (as). These two helpers are the only places that should call Router.push
// or render next/link. Nothing enforces that: one forgotten call silently
// drops the visitor to English.

/** Use instead of Router.push. `url` is the page address without a prefix. */
export function pushLocalized(url, lang = splitLang(Router.asPath).lang) {
  return Router.push(url, withLang(url, lang));
}

/** Use instead of next/link. `href` is the page address without a prefix. */
export function LocalizedLink({ href, lang, children }) {
  const router = useRouter();

  return (
    <Link href={href} as={withLang(href, lang || splitLang(router.asPath).lang)}>
      {children}
    </Link>
  );
}
