// The language rule: how this app decides which language to show.
//
// The rule, in order. The first step that names a supported language wins.
//
//   1. ?lang=es in the address. Somebody asked for it: a link from another
//      page. It beats everything else.
//   2. The cookie. The visitor chose before, so keep to it.
//   3. The browser's language. Only a guess, so it comes after any choice,
//      and it is never saved.
//   4. English.
//
// This file is the one place that knows the rule. src/i18n.ts calls
// resolveLang() once, when the script starts, before anything is drawn.
//
// The package i18next-browser-languagedetector can do a similar job. This
// app uses these few lines of its own instead: one dependency fewer, and the
// rule is short enough to read in full and to keep identical in every app.
//
// The server-rendered version of the same rule is lib/lang.js in
// ../standalone-next9. The reasons for the rule, and the options that were
// not chosen, are in ../../docs/choosing-the-language.md
import { SUPPORTED_LANGS, DEFAULT_LANG, LANG_PARAM, LANG_COOKIE, LANG_COOKIE_DOMAIN } from './config';

// Every value from outside (address, cookie, browser) goes through this.
// Anything that is not one of our languages becomes undefined, so the rule
// moves on to its next step. That is what makes ?lang=zz harmless.
const supported = (value: string | null | undefined): string | undefined =>
  value && SUPPORTED_LANGS.includes(value) ? value : undefined;

// With hash routing the parameter can sit in two places:
//   /?lang=es#/about        (real query string, before the hash)
//   /#/?day=sat&lang=es     (inside the hash, where the router's query lives)
// Both are read; the one before the hash wins. With BrowserRouter only the
// first exists and the hash half of this file can go.
//
// (Hash routing keeps the app's own address after a # sign, so a static
// host only ever has to serve one file. See src/App.tsx.)
const hashParts = () => {
  const [route, query = ''] = window.location.hash.split('?');
  return { route, params: new URLSearchParams(query) };
};

// Step 1 of the rule: what the address asks for, if anything.
export const readLangParam = (): string | undefined =>
  new URLSearchParams(window.location.search).get(LANG_PARAM) ?? hashParts().params.get(LANG_PARAM) ?? undefined;

// Once read, the parameter is removed from the address (no reload, no new
// history entry). Otherwise an old ?lang=es in front of the hash would stay
// through every click and override the switcher on the next reload.
//
// The order of events that would go wrong: the visitor arrives on ?lang=es,
// then picks Russian in the switcher. The cookie now says "ru", but the
// address still says "es", and the address is step 1 of the rule. On reload
// the app would be back in Spanish. By this point the choice is in the
// cookie, so the parameter has done its job and can go.
export const stripLangParam = () => {
  const search = new URLSearchParams(window.location.search);
  const { route, params } = hashParts();
  if (!search.has(LANG_PARAM) && !params.has(LANG_PARAM)) return;
  search.delete(LANG_PARAM);
  params.delete(LANG_PARAM);
  const q = (p: URLSearchParams) => (p.toString() ? `?${p}` : '');
  window.history.replaceState(null, '', window.location.pathname + q(search) + route + q(params));
};

// Step 2: our cookie, found in document.cookie ("name=value; other=value").
const fromCookie = (): string | undefined => {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=([^;]*)`));
  return supported(match?.[1]);
};

// Step 3: the first supported language in the browser's list. The list is
// the visitor's languages in order of preference, from the browser's
// settings. The region is ignored: "es-MX" counts as "es", because this app
// has one Spanish file, not one per country.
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

/**
 * True when the address asked for a language this app has. Used to decide
 * whether to save: only a request counts as a choice.
 */
export const langWasRequested = (): boolean => supported(readLangParam()) !== undefined;

/**
 * Saves the visitor's choice for a year.
 *
 * Call this only for a choice (?lang= or the switcher), never for a guess
 * from the browser's language. A saved guess would look like a choice on the
 * next visit and could not be told apart from one.
 */
export const saveLangCookie = (lang: string) => {
  // path=/ : the whole app sees the cookie, not only the current page.
  // SameSite=Lax : the cookie is still there when the visitor arrives by a
  //   link from another site, which is how most visitors reach the app.
  // Add "; Secure" when the app is only served over https.
  document.cookie =
    `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; SameSite=Lax` +
    (LANG_COOKIE_DOMAIN ? `; domain=${LANG_COOKIE_DOMAIN}` : '');
};
