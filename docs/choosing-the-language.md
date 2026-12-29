# Choosing the language

How an app decides which language to show. There are two cases.

Decide this once, for all your apps, before converting the first one. A
visitor who moves between apps should not have to learn a different switcher
in each, and developers should not have to solve the problem again each time.

| Kind of app | Rule |
|---|---|
| Standalone (has its own address) | `?lang=`, then cookie, then browser language, then English |
| Embedded in a CMS page | The page's language. Nothing else |

## Standalone apps: the recommended rule

Checked in this order. The first one that names a supported language wins.

1. **`?lang=es` in the address.** Lets any page link straight into the app in
   a language. It is also saved to the cookie.
2. **The cookie.** Remembers a choice made with `?lang=` or the switcher.
3. **The browser's language.** A guess. It is not saved.
4. **English.**

The order goes from the most deliberate signal to the least. A link that
names a language was written by someone on purpose, so it comes first. A
remembered choice comes next. The browser's setting is often just what the
device came with, so it only applies when the visitor has never chosen. It
is not saved, because a saved guess would look like a choice on the next
visit.

A visible switcher sets the cookie. An unsupported value (`?lang=zz`) is
ignored.

Why this rule: it is the same on every stack, it leaves the app's routes and
links alone, and a page on the main site can link to `app.example.org/?lang=es`
so the visitor does not choose twice.

Where it lives:

| Stack | Files | Notes |
|---|---|---|
| Next 9 | `examples/standalone-next9/lib/config.js`, `lib/lang.js`, `pages/_app.js`, `pages/_document.js` | The server applies the rule for the first page, so the visitor never sees English first. `<html lang>` is set on the server |
| Vite | `examples/standalone-vite/src/config.ts`, `src/lang.ts`, `src/i18n.ts` | Everything happens in the browser. `?lang=` is removed from the address after it is read |

Pick one parameter name and one cookie name for all your apps. The examples
use `lang` for both.

### Known limits

- The address does not show the language (except right after `?lang=`), so a
  copied link opens in the next visitor's own language.
- Search engines see one address per page, not one per language.
- On a server-rendered app the same address returns different languages. A
  cache in front of it has to take the cookie and the `Accept-Language`
  header into account. Not looked at here.

## Option: one shared cookie for all apps

By default the cookie belongs to one app's host. If your apps are on
subdomains of one domain (`hours.example.org`, `forms.example.org`), setting
the cookie's domain to `.example.org` lets them share one choice: pick
Spanish in one app and the others open in Spanish.

It is one setting: `LANG_COOKIE_DOMAIN` in each example's config file. An
app that does not use it still works with its own cookie.

Before turning it on:

- Check your organisation's cookie and consent policy. The cookie holds a
  language code and nothing about the person.
- Check the name is not already used on that domain.
- Every app must use the same cookie name.
- It does not reach apps on a different domain.
- If the main site is a CMS that uses path prefixes (`/es/...`), the cookie
  does not change the CMS by itself. Link back to the CMS with its prefix.

**Not tested.** The examples run on `127.0.0.1`, where a parent domain
cannot be tried.

## Option: path prefixes (`/es/about`)

Not the default. Use them for an app whose pages should be found by search
engines in each language, or shared as links that keep their language.

Most small service apps are reached from a page of the main site, and that
page is what search engines find. For those, prefixes cost more than they
give: every link and navigation call has to carry the prefix for ever, and
on static hosting the build settings change.

The extra code for each stack, and a build pitfall on Vite, are in
[examples/path-prefix](../examples/path-prefix/README.md).

## Embedded apps: the page wins

An app inside a CMS page must match the page around it. A Spanish page with
an English app in the middle is wrong, whatever the visitor's cookie or
browser says. So the app has no switcher, no cookie and no `?lang=`.

`examples/embedded-drupal/src/pageLanguage.js` reads, in order:

1. `window.drupalSettings.path.currentLanguage` (Drupal puts it on every page)
2. the `lang` attribute of `<html>`
3. English

If the page is in a language the app has no file for, the app shows English
and marks its own box `lang="en"`.

For links from the app to other pages of the site, use `getPathPrefix()` so
a Spanish page links to `/es/...`.

The CMS has its own work to do: the page that holds the app must exist under
each language's address. That is outside this repo.

## Tested and not tested

- Tested here with Playwright (Chromium): every step of the standalone rule
  and its order, on both stacks; the embedded rule against static test pages.
  Counts are in the root README.
- Not tested: the shared cookie; a cache or CDN; real Drupal with this
  example; browsers other than Chromium.
