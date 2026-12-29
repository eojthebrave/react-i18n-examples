// OPTIONAL. Replaces src/lang.ts when the language is a path prefix in front
// of hash routing. English has no prefix:
//   /#/about      /es/#/about
//
// Read ../README.md first: prefixes are not the recommended default.
//
// This is variant A, the smaller change. The app's routes stay after the #
// sign as before, and only the part before it gains a language. The rule
// becomes "the first part of the path is the language": no cookie, no look
// at the browser's language. Compare ../standalone-vite/src/lang.ts.
//
// What it does not give you: search engines do not see the part after #, so
// they still find one page per language at most, not one per route.
import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';

// The folder each language lives under. English keeps the root, so existing
// links and bookmarks still work.
export const prefixFor = (lng: string) => (lng === DEFAULT_LANG ? '/' : `/${lng}/`);

// A static host answers every path with index.html, so the app has to police
// the path itself. The address bar is corrected in place (no reload):
//   /es, /ES/, /es/anything   -> /es/   (Spanish)
//   /zz/, /en/, /anything     -> /      (English: an unsupported prefix never
//                                        renders as if it were a language)
// The hash route is kept in every case.
export const langFromPath = (): string => {
  const { pathname, search, hash } = window.location;
  const segment = pathname.split('/')[1].toLowerCase();
  const lng = SUPPORTED_LANGS.includes(segment) ? segment : DEFAULT_LANG;
  if (pathname !== prefixFor(lng)) {
    window.history.replaceState(null, '', prefixFor(lng) + search + hash);
  }
  return lng;
};
