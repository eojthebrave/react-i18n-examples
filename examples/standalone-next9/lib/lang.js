// The language rule: how this app decides which language to show.
//
// The rule, in order. The first step that names a supported language wins.
//
//   1. ?lang=es in the address. Somebody asked for it: a link from another
//      page, or the switcher. It beats everything else.
//   2. The cookie. The visitor chose before, so keep to it.
//   3. The browser's language. Only a guess, so it comes after any choice,
//      and it is never saved.
//   4. English.
//
// This file is the one place that knows the rule. resolveLang() is called
// from pages/_app.js (to pick the strings) and pages/_document.js (to set
// <html lang>), on the server and in the browser, so the two can never
// disagree about the language of a page.
//
// It needs nothing from the web server except Node's ordinary request and
// response objects. That is why server.js has no language code in it.
//
// The browser-only version of the same rule is src/lang.ts in
// ../standalone-vite. The reasons for the rule, and the options that were
// not chosen, are in ../../docs/choosing-the-language.md
import {
  SUPPORTED_LANGS,
  DEFAULT_LANG,
  LANG_PARAM,
  LANG_COOKIE,
  LANG_COOKIE_DOMAIN,
} from './config';

// Every value from outside (address, cookie, header) goes through this.
// Anything that is not one of our languages becomes undefined, so the rule
// moves on to its next step. That is what makes ?lang=zz harmless.
const supported = value =>
  typeof value === 'string' && SUPPORTED_LANGS.includes(value)
    ? value
    : undefined;

// A header can arrive as a list when it was sent more than once.
const header = value => (Array.isArray(value) ? value[0] : value) || '';

// Finds our cookie in a "Cookie" header or in document.cookie. Both have the
// same shape: "name=value; other=value".
function fromCookie(cookieHeader) {
  const match = (cookieHeader || '').match(
    new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=([^;]*)`)
  );
  return supported(match ? match[1] : undefined);
}

// Reads the browser's Accept-Language header, for example
// "fr-CA,es-MX;q=0.8,en;q=0.5". Each entry is a language the visitor reads,
// and q says how much they prefer it (1 when left out). This returns the
// most preferred one that we support. The region is ignored: "es-MX" counts
// as "es", because this app has one Spanish file, not one per country.
function fromAcceptLanguage(value) {
  return (value || '')
    .split(',')
    .map(part => {
      const [tag, q] = part.trim().split(';q=');
      return { lang: tag.split('-')[0].toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q)
    .map(item => supported(item.lang))
    .find(Boolean);
}

/**
 * The language rule: ?lang= in the address, else the cookie, else the
 * browser's language (the Accept-Language header), else English.
 *
 * Takes the Next context ({ req, query }). Next gives the same kind of
 * object to getInitialProps on the server and in the browser; only on the
 * server does it have a request (req).
 *
 * In the browser there is no request and no Accept-Language header. By then
 * the server has already decided once and written the answer into
 * <html lang>, so the last step there reads that instead of guessing again.
 */
export function resolveLang({ req, query }) {
  // Step 1. The same code on the server and in the browser.
  const fromQuery = supported(query && query[LANG_PARAM]);
  if (fromQuery) {
    return fromQuery;
  }

  // Steps 2 to 4 on the server: read the request's headers.
  if (req) {
    return (
      fromCookie(header(req.headers.cookie)) ||
      fromAcceptLanguage(header(req.headers['accept-language'])) ||
      DEFAULT_LANG
    );
  }

  // Steps 2 to 4 in the browser, after a click on a link inside the app.
  return (
    fromCookie(document.cookie) ||
    supported(document.documentElement.lang) ||
    DEFAULT_LANG
  );
}

/**
 * Saves the choice for a year. On the server pass the response, so the
 * cookie goes out as a header with the page; in the browser omit it.
 *
 * Call this only for a choice (?lang= or the switcher), never for a guess
 * from the browser's language. A saved guess would look like a choice on the
 * next visit and could not be told apart from one.
 */
export function saveLangCookie(lang, res) {
  // path=/ : the whole app sees the cookie, not only the current page.
  // SameSite=Lax : the cookie is still sent when the visitor arrives by a
  //   link from another site, which is how most visitors reach the app.
  // Add "; Secure" when the app is only served over https.
  const cookie =
    `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; SameSite=Lax` +
    (LANG_COOKIE_DOMAIN ? `; domain=${LANG_COOKIE_DOMAIN}` : '');

  if (res) {
    res.setHeader('Set-Cookie', cookie);
  } else {
    document.cookie = cookie;
  }
}
