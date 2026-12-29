// OPTIONAL. Replaces src/lang.ts when the language is a path prefix and the
// app uses real paths (BrowserRouter), not hash routing. English has no
// prefix:
//   /about      /es/about
//
// Read ../README.md first: prefixes are not the recommended default.
//
// This is variant B, the full version: every route has its own address in
// every language, which is what a search engine or a shared link needs. It
// is also the bigger change. The app must move from HashRouter to
// BrowserRouter, the host must serve index.html for every path, and this
// file has to tidy up every odd address a visitor might arrive with,
// because there is no server to do it. Compare the default,
// ../standalone-vite/src/lang.ts, which only reads a parameter.
import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';

// Router basename for a language ('' for English) and the address of a route
// in it. The Spanish home page is /es, not /es/: that is what the router's
// own links produce for "/" under a basename.
export const prefixFor = (lng: string) => (lng === DEFAULT_LANG ? '' : `/${lng}`);
export const urlFor = (lng: string, pathname: string, rest = '') =>
  (prefixFor(lng) && pathname === '/' ? prefixFor(lng) : prefixFor(lng) + pathname) + rest;

// A first segment shaped like a language code (zz, pt-BR) that is not
// supported. No route may ever be named like this.
const LOOKS_LIKE_LANG = /^[a-z]{2}(-[a-z]{2})?$/i;

// A static host answers every path with index.html, so the app has to police
// the address itself. The address bar is corrected in place (no reload)
// before the router starts:
//   /es/, /ES/about          -> /es, /es/about     (Spanish)
//   /zz/about, /en/about     -> /about             (English: an unsupported
//                               prefix never renders as if it were a language)
//   /#/about?x=1             -> /about?x=1         (old hash-router addresses)
//   /es/#/about?x=1          -> /es/about?x=1
// Any other unknown path is left alone and reaches the router's "not found" route.
export const langFromPath = (): string => {
  const { pathname, search, hash } = window.location;
  const [first, ...rest] = pathname.slice(1).split('/');
  const code = first.toLowerCase();
  const lng = SUPPORTED_LANGS.includes(code) ? code : DEFAULT_LANG;
  let route = LOOKS_LIKE_LANG.test(first) ? `/${rest.join('/')}` : pathname;
  let query = search + hash;
  if (hash.startsWith('#/')) {
    const [hashRoute, hashQuery = ''] = hash.slice(1).split('?');
    const params = new URLSearchParams(hashQuery);
    new URLSearchParams(search).forEach((value, key) => params.append(key, value));
    route = hashRoute;
    query = params.toString() ? `?${params}` : '';
  }
  const target = urlFor(lng, route, query);
  if (target !== pathname + search + hash) window.history.replaceState(null, '', target);
  return lng;
};
