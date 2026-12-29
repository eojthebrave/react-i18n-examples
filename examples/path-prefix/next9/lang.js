// OPTIONAL. Replaces lib/lang.js when the language is carried by a path
// prefix (/es/about) and not by ?lang= and a cookie.
//
// Read ../README.md first: prefixes are not the recommended default.
//
// With prefixes the rule becomes one line: the first part of the path is the
// language. There is no cookie and no look at the browser's language,
// because the address says everything. That is the attraction: every page
// has one address per language, which can be shared and indexed.
//
// The cost is in the rest of the app. Next 9 has no idea that /es/about and
// /about are the same page. So the app needs two small functions to convert
// between "the address in the bar" and "the page Next knows", and every
// link in the app has to use them. They are below; the links are in
// localized-nav.js.
//
// The file it replaces, ../standalone-next9/lib/lang.js, is longer, but
// nothing else in that app has to know about it.
import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';

// English keeps its existing addresses, so nothing already linked or
// bookmarked breaks. Only the other languages get a prefix.
const PREFIXED_LANGS = SUPPORTED_LANGS.filter(lang => lang !== DEFAULT_LANG);

/**
 * Splits the address-bar path into its language and the page address:
 *   /es/about?x=1 -> { lang: 'es', url: '/about?x=1' }
 *   /es           -> { lang: 'es', url: '/' }
 *   /about?x=1    -> { lang: 'en', url: '/about?x=1' }
 * The default language has no prefix.
 *
 * A first segment that is not one of our languages is treated as part of
 * the page address. That is why no page may ever be named like a language
 * code: a page at /es could never be reached.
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
