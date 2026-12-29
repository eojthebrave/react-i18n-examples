import {
  SUPPORTED_LANGS,
  DEFAULT_LANG,
  LANG_PARAM,
  LANG_COOKIE,
  LANG_COOKIE_DOMAIN,
} from './config';

const supported = value =>
  typeof value === 'string' && SUPPORTED_LANGS.includes(value)
    ? value
    : undefined;

// A header can arrive as a list when it was sent more than once.
const header = value => (Array.isArray(value) ? value[0] : value) || '';

function fromCookie(cookieHeader) {
  const match = (cookieHeader || '').match(
    new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=([^;]*)`)
  );
  return supported(match ? match[1] : undefined);
}

// First supported language in the header, by q value. "es-MX" counts as "es".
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
 * Takes the Next context ({ req, query }). In the browser there is no request
 * and no Accept-Language header, so the last step there is the language the
 * server already rendered (<html lang>).
 */
export function resolveLang({ req, query }) {
  const fromQuery = supported(query && query[LANG_PARAM]);
  if (fromQuery) {
    return fromQuery;
  }

  if (req) {
    return (
      fromCookie(header(req.headers.cookie)) ||
      fromAcceptLanguage(header(req.headers['accept-language'])) ||
      DEFAULT_LANG
    );
  }

  return (
    fromCookie(document.cookie) ||
    supported(document.documentElement.lang) ||
    DEFAULT_LANG
  );
}

/** Saves the choice. On the server pass the response; in the browser omit it. */
export function saveLangCookie(lang, res) {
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
