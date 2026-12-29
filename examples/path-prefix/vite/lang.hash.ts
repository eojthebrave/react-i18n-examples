// OPTIONAL. Replaces src/lang.ts when the language is a path prefix in front
// of hash routing. English has no prefix:
//   /#/about      /es/#/about
import { SUPPORTED_LANGS, DEFAULT_LANG } from './config';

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
