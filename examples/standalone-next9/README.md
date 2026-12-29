# Standalone app, Next 9 and React 16 (server-rendered)

A made-up "Library hours" lookup. The branches and hours are invented.

This example is for an older app that renders its pages on the server: Next 9,
React 16, class components. It is a complete, running app, and every file is
commented to explain why it is written the way it is.

## What you will learn

- **How text is written in the code** so a tool can extract it: plain
  strings, strings with values, a sentence with a link in it, and plurals.
- **How the app picks a language** with one rule (`?lang=`, then a cookie,
  then the browser's language, then English), on the server and in the
  browser.
- **Why a server-rendered app needs one translator per request**, and what
  goes wrong without it.
- **How three commands keep the translation files in step with the code.**

If your app runs only in the browser, read
[standalone-vite](../standalone-vite) instead. If it sits inside a page of a
CMS, read [embedded-drupal](../embedded-drupal).

## Before you start

You need Node and npm. This was run on Node 24 only. It helps to know React
and to have seen Next's `pages/` folder. You do not need to know i18next:
the comments explain it as it comes up.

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
npm run build        # sets NODE_OPTIONS=--openssl-legacy-provider, needed by Next 9 on Node 17 and later
PORT=5410 npm run start
```

Then open these, and watch the address, the page text and the switcher:

| Address | What it shows |
|---|---|
| `http://127.0.0.1:5410/` | Your browser's language if it is Spanish or Russian, otherwise English |
| `/?lang=es` | Spanish, because the address asks for it. The choice is saved |
| `/` again | Still Spanish: the cookie remembers |
| `/?day=sat&lang=ru` | Russian, and a plural with a different form for 3 |
| `/?lang=fr` | No French file, so the request is ignored and the rule carries on to the cookie |

```sh
npm run i18n:check   # the three checks
npm run i18n:extract # after changing English text in the code
```

## Read the files in this order

Each file starts with a comment that says what it is for.

| # | File | What it teaches |
|---|---|---|
| 1 | `lib/config.js` | The settings: which languages, the parameter name, the cookie. Everything else imports from here |
| 2 | `pages/index.js` | How text is written: the key-and-English convention, `<Trans>` for a sentence with a link, a plural. Also how a class component gets its translator |
| 3 | `components/BranchHours.js` | Placeholders, and the hook that function components use |
| 4 | `locales/README.md`, then `locales/en/translation.json` | What extraction produces from the code you just read, and how the other languages relate to it |
| 5 | `lib/lang.js` | The language rule, step by step, with the reason for the order |
| 6 | `lib/i18n.js` | The i18next set-up, and why it makes a new instance per request |
| 7 | `pages/_app.js` | Where the rule and the set-up meet: choose, save, provide |
| 8 | `pages/_document.js` | `<html lang>`, set on the server |
| 9 | `components/LanguageSwitcher.js` | A switcher that is only links |
| 10 | `i18next.config.mjs`, `check.sh` | The tool's settings and the three checks |
| 11 | `data/branches.js` | What is *not* translated this way: data, and day names |
| 12 | `server.js` | A server with no language code in it, on purpose |
| 13 | `test/prove.js` | Every claim above as a test |

`pages/about.js` is a second page, there so that navigation can be tested.

## The idea in one paragraph

English text stays in the code, as the default of each string:
`t('closed', 'Closed')`. `npm run i18n:extract` copies it into
`locales/en/translation.json` and gives every other language the same keys.
A translator fills in the other files. When a developer changes the English
in the code, `extract` empties that string in the other languages, and the
`status` check fails until it is translated again. Nobody has to remember to
tell the translators: the failing check is the reminder.

## Try it: change a string

This is the quickest way to see the whole loop. Undo it with
`git checkout .` afterwards.

1. In `pages/about.js`, change `'About these hours'` to something else (it
   is there twice).
2. `npm run i18n:check` fails: the English file no longer matches the code.
3. `npm run i18n:extract`. Look at `git diff`: the English file has the new
   text, and `aboutTitle` is now empty in Spanish and Russian.
4. `npm run i18n:check` fails again, at `status`: two languages are
   incomplete.
5. Fill in the two empty values and run the check once more. It passes.

More: [when English changes](../../docs/when-english-changes.md).

## To use this in your own app

Copy these, then change what the right-hand column says.

| Copy | Change |
|---|---|
| `i18next.config.mjs` | `locales`, and `input` to where your source files are |
| `check.sh` | Nothing |
| `lib/config.js` | The languages. Agree the parameter and cookie names once for all your apps |
| `lib/lang.js` | Nothing |
| `lib/i18n.js` | The imports and `RESOURCES`, one line per language |
| `components/LanguageSwitcher.js` | The markup, to match your design |
| The language parts of `pages/_app.js` and `pages/_document.js` | Merge into your own; do not replace yours |

Add the two `i18n:` scripts from `package.json`, and the packages with the
exact versions shown there.

Then the real work starts: wrapping your app's own text. That is
[convert an app](../../docs/convert-an-app.md), and `pages/index.js` is the
pattern to follow.

## Using hapi, Express or another server

The rule does not live in the server. `resolveLang()` reads Node's request
(`ctx.req`: the `cookie` and `accept-language` headers) and `saveLangCookie()`
writes Node's response (`ctx.res`). Next passes both to `_app.js` and
`_document.js`. So the only requirement is that your server hands Node's raw
request and response to Next. On hapi these are `request.raw.req` and
`request.raw.res`, which a hapi adapter for Next already passes on.
An earlier trial ran the same two functions behind hapi. That server is not
part of this repo.

## Tested

- `npm ci`, build, and `npm run i18n:check` on Node 24.
- `test/prove.js`: 28 checks with Playwright (Chromium) against the production
  build. Run with `npm run build && PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node test/prove.js`.
- The "Try it" steps above, on a scratch copy of this folder: the check
  exited with 1, then 1, then 0.
- The translation checks for this folder have run on GitHub, in this
  repository's own pull requests.

## Not tested

- Node 12 or 14, which apps of this age often run on. Their built-in `Intl`
  may only know English, so the day names (from `Intl.DateTimeFormat`) could
  differ between server and browser.
- `npm run dev`.
- A shared cookie on a parent domain.
- A cache or CDN in front of the app. The same address now returns different
  languages depending on the cookie and the browser, so a cache needs to know.
- TypeScript. This example is plain JavaScript; see
  [troubleshooting](../../docs/troubleshooting.md) for old TypeScript.
- Any browser other than Chromium.
- Nobody has yet followed this README from the top as a newcomer.

## Dependencies

**Do not deploy this example.** Next 9.0.6 and React 16.8.5 are years old and
pull in packages with known security problems (26 entries in the lockfile
are marked deprecated by their authors). They are here only because apps of
this age exist and need a worked example. One of those deprecation notices,
copied into `package-lock.json` by npm, contains its author's email address.

All pinned. `i18next` 23.16.8 and `react-i18next` 13.5.0 are old major
versions: current `react-i18next` needs React 18. `i18next-cli` 1.99.1 is for
development only.
