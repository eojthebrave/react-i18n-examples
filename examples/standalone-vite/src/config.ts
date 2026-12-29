// Every language setting for this app is in this file.

// Languages the app is translated into. Keep in step with "locales" in
// i18next.config.mjs and with the imports in src/i18n.ts.
export const SUPPORTED_LANGS = ['en', 'es', 'ru'];
export const DEFAULT_LANG = 'en';

// Each language's name, in that language, for the switcher. Not translated.
export const LANG_NAMES: Record<string, string> = { en: 'English', es: 'Español', ru: 'Русский' };

// The address parameter that asks for a language: /?lang=es
export const LANG_PARAM = 'lang';

// The cookie that remembers the visitor's choice. It holds a language code
// and nothing else.
export const LANG_COOKIE = 'lang';

// Empty: the cookie belongs to this app's host only.
//
// Optional: to share one choice between every app on the same parent domain,
// set this to that domain with a leading dot, for example '.example.org'.
// A visitor who picks Spanish in one app then gets Spanish in the others.
// Every app must use the same LANG_COOKIE name. Check your organisation's
// cookie policy and that the name is not already in use on that domain.
// A shared domain has NOT been tested in this example (it cannot be on
// 127.0.0.1).
export const LANG_COOKIE_DOMAIN = '';
