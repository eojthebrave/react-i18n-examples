// OPTIONAL. Replaces lib/lang.js when the language is carried by a path
// prefix (/es/about) and not by ?lang= and a cookie.
import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';

const PREFIXED_LANGS = SUPPORTED_LANGS.filter(lang => lang !== DEFAULT_LANG);

/**
 * Splits the address-bar path into its language and the page address:
 *   /es/about?x=1 -> { lang: 'es', url: '/about?x=1' }
 *   /es           -> { lang: 'es', url: '/' }
 *   /about?x=1    -> { lang: 'en', url: '/about?x=1' }
 * The default language has no prefix.
 */
export function splitLang(asPath) {
  const match = asPath.match(/^\/([^/?#]+)(\/[^?#]*)?(.*)$/);

  if (match && PREFIXED_LANGS.includes(match[1])) {
    return { lang: match[1], url: (match[2] || '/') + match[3] };
  }

  return { lang: DEFAULT_LANG, url: asPath };
}

/** Adds the language prefix to a page address: ('/about?x=1', 'es') -> '/es/about?x=1' */
export function withLang(url, lang) {
  if (lang === DEFAULT_LANG) {
    return url;
  }

  return `/${lang}${url.replace(/^\/(?=$|[?#])/, '')}`;
}

/**
 * The language rule: the path prefix decides. Takes the Next context; asPath
 * is the address-bar path on the server (req.url) and in the browser.
 */
export function resolveLang({ asPath }) {
  return splitLang(asPath).lang;
}
