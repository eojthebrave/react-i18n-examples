# App embedded in a CMS page (Drupal), React 16

A made-up "Library hours" widget meant to be dropped into a page of a Drupal
site. The branches and hours are invented.

This example is for an app that does not have its own address. It is a
script that a CMS page loads, and it draws itself inside a box on that page.
It is a complete, running example, and every file is commented to explain
why it is written the way it is.

**The page's language always wins.** The app has no switcher, no cookie and no
`?lang=`. A visitor on a Spanish page gets the app in Spanish.

## What you will learn

- **How text is written in the code** so a tool can extract it: plain
  strings, strings with values, a sentence with a link in it, and plurals.
- **How an embedded app finds out the page's language**, in a few lines of code
  with no dependencies, and why it should not choose a language itself.
- **What to do when the page is in a language the app has no file for.**
- **How to keep links from the app in the page's language.**
- **How three commands keep the translation files in step with the code.**

If your app has its own address, read [standalone-next9](../standalone-next9)
(server-rendered) or [standalone-vite](../standalone-vite) (browser-only)
instead.

## Before you start

You need Node and npm. This was run on Node 24 only. You do not need Drupal
or any CMS: static test pages stand in for it. You do not need to know
i18next: the comments explain it as it comes up.

Two words used throughout:

- **i18next** is the library that looks up a string in the current language.
  **react-i18next** connects it to React.
- **i18next-cli** is a command-line tool, used only during development. It
  reads the code, writes the string files, and checks them.

Paths in the code comments are written from this folder, the one that holds
`package.json`.

## Run it

```sh
npm ci
npm run build          # writes dist/library-hours.js
PORT=5431 npm run serve
```

Then open the test pages. Each is one situation the app can find itself in.
All of them load the same script.

| Page under `http://127.0.0.1:5431/test-pages/` | The page says | The app shows |
|---|---|---|
| `en.html` | English | English |
| `es.html` | Spanish | Spanish, and its link goes to `/es/...` |
| `ru.html` | Russian | Russian |
| `fr.html` | French | English, in a box marked `lang="en"`: there is no French file |
| `html-lang-only.html` | Spanish, by `<html lang>` only | Spanish: the fallback source works |
| `settings-win.html` | Spanish in `drupalSettings`, English in `<html lang>` | Spanish: `drupalSettings` is trusted first |
| `no-hints.html` | Nothing | English |

```sh
npm run i18n:check   # the three checks
npm run i18n:extract # after changing English text in the code
```

## Read the files in this order

Each file starts with a comment that says what it is for.

| # | File | What it teaches |
|---|---|---|
| 1 | `test-pages/en.html` | What the app needs from a page: a language, a box, a script tag |
| 2 | `src/pageLanguage.js` | The whole language rule: ask the page. Also the path prefix for links |
| 3 | `src/i18n.js` | The i18next set-up, started with the page's language; falling back to English |
| 4 | `src/index.jsx` | Mounting the app, and marking its box `lang="en"` when it falls back |
| 5 | `src/HoursApp.jsx` | How text is written: the key-and-English convention, `<Trans>` for a sentence with a link, a plural. A class component calling `i18next.t()`, and why that is safe here |
| 6 | `src/BranchHours.jsx` | Placeholders, and the hook that function components use |
| 7 | `locales/README.md`, then `locales/en/translation.json` | What extraction produces from the code you just read, and how the other languages relate to it |
| 8 | `i18next.config.mjs`, `check.sh` | The tool's settings and the three checks |
| 9 | `src/branches.js` | What is *not* translated this way: data, and day names |
| 10 | `test/prove.cjs` | Every claim above as a test |

`vite.config.mjs` builds the single script and `serve.mjs` serves the test
pages.

## The idea in one paragraph

English text stays in the code, as the default of each string:
`t('closed', 'Closed')`. `npm run i18n:extract` copies it into
`locales/en/translation.json` and gives every other language the same keys.
A translator fills in the other files. When a developer changes the English
in the code, `extract` empties that string in the other languages, and the
`status` check fails until it is translated again. Nobody has to remember to
tell the translators: the failing check is the reminder.

## To use this in your own app

Copy these, then change what the right-hand column says.

| Copy | Change |
|---|---|
| `i18next.config.mjs` | `locales`, and `input` to where your source files are |
| `check.sh` | Nothing |
| `src/pageLanguage.js` | Nothing |
| `src/i18n.js` | The imports and `resources`, one line per language |

Import `./i18n` in your entry file before the app, as `src/index.jsx` does,
and set `lang` on the app's container the same way. Add the two `i18n:`
scripts from `package.json`, and the packages with the exact versions shown
there.

Use the language codes your CMS uses for its pages. The app is given the
page's code and looks for a file with that name.

Then the real work starts: wrapping your app's own text. That is
[convert an app](../../docs/convert-an-app.md), and `src/HoursApp.jsx` is the
pattern to follow.

## Design notes

- **Calling `i18next.t()` in a class component is fine here.** The language
  is fixed when the page loads and the strings are in the bundle. This is not
  true for a server-rendered app.
- **Everything around the app belongs to the CMS.** The page title, menus and
  any data the CMS sends are translated there, not in these files. The page
  that holds the app must also exist under each language's address; that is
  work in the CMS, outside this repo.
- **Links to other pages of the site** should use `getPathPrefix()`, so a
  Spanish page links to `/es/...`.
- **The bundler does not matter.** Vite is used because it is small. The
  helper and the set-up file are plain JavaScript and work under webpack.
- **One build serves every language.** Nothing is built or configured per
  language.

## Tested

- `npm ci`, build, and `npm run i18n:check` on Node 24.
- `test/prove.cjs`: 22 checks with Playwright (Chromium) against the test
  pages. Run with `npm run build && PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node test/prove.cjs`.
- An earlier trial ran the same helper inside real Drupal pages. That trial is
  not part of this repo.
- The translation checks for this folder have run on GitHub, in this
  repository's own pull requests.

## Not tested

- This example inside a real Drupal site.
- Region codes from the CMS such as `zh-hans` or `pt-br`.
- Drupal with script aggregation on.
- Any browser other than Chromium.
- Nobody has yet followed this README from the top as a newcomer.
