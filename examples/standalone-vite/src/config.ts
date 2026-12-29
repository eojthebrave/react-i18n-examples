// Every language setting the running app uses, in one file.
//
// Read this file first. src/lang.ts (the rule that picks a language),
// src/i18n.ts (the translation set-up) and the switcher all import from
// here, so adding a language or renaming the cookie is a change in one place.
//
// The same file is lib/config.js in ../standalone-next9. An organisation
// with several apps should use the same names in all of them: see
// ../../docs/choosing-the-language.md

// The languages this app has a translation file for. A visitor who asks for
// any other language gets DEFAULT_LANG.
//
// Keep this list in step with "locales" in i18next.config.mjs (the tool) and
// with the imports in src/i18n.ts (the bundle). Nothing checks that for you.
export const SUPPORTED_LANGS = ['en', 'es', 'ru'];

// The language the English text in the code is written in, and the one shown
// when nothing else matches.
export const DEFAULT_LANG = 'en';

// What the switcher shows for each language. Each name is written in its own
// language, so a visitor who cannot read the current page can still find
// theirs. That is why these are not in the translation files.
export const LANG_NAMES: Record<string, string> = { en: 'English', es: 'Español', ru: 'Русский' };

// The address parameter that asks for a language: /?lang=es
// Any page, on any site, can link into the app in a chosen language with it.
export const LANG_PARAM = 'lang';

// The cookie that remembers the visitor's choice between visits. It holds a
// language code such as "es" and nothing else: nothing about the person.
export const LANG_COOKIE = 'lang';

// Which hosts the cookie is sent to. Empty means this app's host only, which
// is the browser's default and needs no decision from anybody.
//
// Optional: to share one choice between every app on the same parent domain,
// set this to that domain with a leading dot, for example '.example.org'.
// A visitor who picks Spanish in one app then gets Spanish in the others.
// Every app must use the same LANG_COOKIE name. Check your organisation's
// cookie policy and that the name is not already in use on that domain.
// A shared domain has NOT been tested in this example (it cannot be on
// 127.0.0.1).
export const LANG_COOKIE_DOMAIN = '';
