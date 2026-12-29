import { SUPPORTED_LANGS, DEFAULT_LANG, LANG_PARAM, LANG_COOKIE, LANG_COOKIE_DOMAIN } from './config';

const supported = (value: string | null | undefined): string | undefined =>
  value && SUPPORTED_LANGS.includes(value) ? value : undefined;

// With hash routing the parameter can sit in two places:
//   /?lang=es#/about        (real query string, before the hash)
//   /#/?day=sat&lang=es     (inside the hash, where the router's query lives)
// Both are read; the one before the hash wins. With BrowserRouter only the
// first exists and the hash half of this file can go.
const hashParts = () => {
  const [route, query = ''] = window.location.hash.split('?');
  return { route, params: new URLSearchParams(query) };
};

export const readLangParam = (): string | undefined =>
  new URLSearchParams(window.location.search).get(LANG_PARAM) ?? hashParts().params.get(LANG_PARAM) ?? undefined;

// Once read, the parameter is removed from the address (no reload, no new
// history entry). Otherwise an old ?lang=es in front of the hash would stay
// through every click and override the switcher on the next reload.
export const stripLangParam = () => {
  const search = new URLSearchParams(window.location.search);
  const { route, params } = hashParts();
  if (!search.has(LANG_PARAM) && !params.has(LANG_PARAM)) return;
  search.delete(LANG_PARAM);
  params.delete(LANG_PARAM);
  const q = (p: URLSearchParams) => (p.toString() ? `?${p}` : '');
  window.history.replaceState(null, '', window.location.pathname + q(search) + route + q(params));
};

const fromCookie = (): string | undefined => {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=([^;]*)`));
  return supported(match?.[1]);
};

// First supported language in the browser's list. "es-MX" counts as "es".
const fromBrowser = (): string | undefined =>
  (navigator.languages ?? [navigator.language])
    .map((tag) => supported(tag.split('-')[0].toLowerCase()))
    .find(Boolean);

/**
 * The language rule: ?lang= in the address, else the cookie, else the
 * browser's language, else English.
 */
export const resolveLang = (): string =>
  supported(readLangParam()) ?? fromCookie() ?? fromBrowser() ?? DEFAULT_LANG;

/** True when the address asked for a language this app has. */
export const langWasRequested = (): boolean => supported(readLangParam()) !== undefined;

/** Saves the visitor's choice for a year. */
export const saveLangCookie = (lang: string) => {
  // Add "; Secure" when the app is only served over https.
  document.cookie =
    `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; SameSite=Lax` +
    (LANG_COOKIE_DOMAIN ? `; domain=${LANG_COOKIE_DOMAIN}` : '');
};
