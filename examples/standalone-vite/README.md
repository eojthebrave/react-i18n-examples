# Standalone app, Vite and React 18 (browser-only)

A made-up "Library hours" lookup. The branches and hours are invented.

This example is for a modern app that runs entirely in the browser: Vite,
React 18, TypeScript, function components, react-router with hash routing.
It is a complete, running app, and every file is commented to explain why it
is written the way it is.

## What you will learn

- **How text is written in the code** so a tool can extract it: plain
  strings, strings with values, a sentence with a link in it, and plurals.
- **How the app picks a language** with one rule (`?lang=`, then a cookie,
  then the browser's language, then English), entirely in the browser.
- **How a switcher changes language in place**, with no reload.
- **How three commands keep the translation files in step with the code.**

If your app renders pages on a server, read
[standalone-next9](../standalone-next9) instead. If it sits inside a page of
a CMS, read [embedded-drupal](../embedded-drupal).

## Before you start

You need Node and npm. This was run on Node 24 only. It helps to know React
hooks. You do not need to know i18next: the comments explain it as it comes
up.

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
npm run build
PORT=5421 npm run serve
```

Then open these, and watch the address, the page text and the switcher:

| Address | What it shows |
|---|---|
| `http://127.0.0.1:5421/` | Your browser's language if it is Spanish or Russian, otherwise English |
| `/?lang=es` | Spanish, because the address asks for it. The choice is saved, and `?lang=es` disappears from the address |
| `/` again | Still Spanish: the cookie remembers |
| `/#/?day=sat&lang=ru` | Russian, and a plural with a different form for 3 |
| `/?lang=fr` | No French file, so the request is ignored and the rule carries on to the cookie |

Then press a button in the switcher: the page changes with no reload.

```sh
npm run i18n:check   # the three checks
npm run i18n:extract # after changing English text in the code
```

## Read the files in this order

Each file starts with a comment that says what it is for.

| # | File | What it teaches |
|---|---|---|
| 1 | `src/config.ts` | The settings: which languages, the parameter name, the cookie. Everything else imports from here |
| 2 | `src/pages/HoursPage.tsx` | How text is written: the key-and-English convention, `<Trans>` for a sentence with a link, a plural |
| 3 | `src/BranchHours.tsx` | Placeholders |
| 4 | `locales/README.md`, then `locales/en/translation.json` | What extraction produces from the code you just read, and how the other languages relate to it |
| 5 | `src/lang.ts` | The language rule, step by step, with the reason for the order, and why `?lang=` is removed after it is read |
| 6 | `src/i18n.ts` | The i18next set-up: choose, start, set `<html lang>`, save |
| 7 | `src/main.tsx` | Why the set-up is imported before the app |
| 8 | `src/LanguageSwitcher.tsx` | Switching in place |
| 9 | `src/App.tsx` | Routes with nothing about language in them |
| 10 | `i18next.config.mjs`, `check.sh` | The tool's settings and the three checks |
| 11 | `src/branches.ts` | What is *not* translated this way: data, and day names |
| 12 | `test/prove.cjs` | Every claim above as a test |

`src/pages/AboutPage.tsx` is a second page, `serve.mjs` a small server for
trying the built app, and `vite.config.ts` the build settings. `index.html`
says `lang="en"` and has an English title; the script corrects both as soon
as it runs.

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

1. In `src/pages/AboutPage.tsx`, change `'About these hours'` to something
   else.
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
| `src/config.ts` | The languages. Agree the parameter and cookie names once for all your apps |
| `src/lang.ts` | Nothing. With `BrowserRouter`, the half that reads the hash can go |
| `src/i18n.ts` | The imports and `resources`, one line per language; the title's key |
| `src/LanguageSwitcher.tsx` | The markup, to match your design |

Import `./i18n` in your entry file before the app, as `src/main.tsx` does.
Add the two `i18n:` scripts from `package.json`, and the packages with the
exact versions shown there.

Then the real work starts: wrapping your app's own text. That is
[convert an app](../../docs/convert-an-app.md), and `src/pages/HoursPage.tsx`
is the pattern to follow.

## Design notes

- **`?lang=` is removed from the address after it is read.** The choice is in
  the cookie by then. Left in place it would override the switcher on reload.
  The cost: the address in the bar is not a link that carries the language.
- **The rule is about 40 lines of our own code** (`src/lang.ts`), not the
  `i18next-browser-languagedetector` package. That package can do the same
  job. It was left out to keep one fewer dependency. From a reading of its
  source it may also miss `lang=` inside a hash address; that was not run.
- **`<html lang>` is set by script.** There is no server to set it. Until the
  script runs it says `en`.
- **All three languages are in the bundle.** Fine for a few languages; see
  [troubleshooting](../../docs/troubleshooting.md).

## Tested

- `npm ci`, build (`tsc` and Vite), and `npm run i18n:check` on Node 24.
- `test/prove.cjs`: 22 checks with Playwright (Chromium) against the built
  app. Run with `npm run build && PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node test/prove.cjs`.
- The "Try it" loop: run on GitHub in this repository's pull request 1,
  where the checks failed, failed again after extracting, and passed after
  translating.

## Not tested

- `BrowserRouter` instead of `HashRouter`. The rule should not care, but this
  was not run.
- `npm run dev`.
- A shared cookie on a parent domain.
- A real static host. `serve.mjs` only imitates one.
- Any browser other than Chromium.
- Nobody has yet followed this README from the top as a newcomer.
