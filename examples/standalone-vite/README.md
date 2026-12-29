# Standalone app, Vite and React 18

A made-up "Library hours" lookup. The branches and hours are invented.
It shows the recommended language rule in a browser-only app with
react-router (hash routing), TypeScript and function components.

## What to look at

| File | What it shows |
|---|---|
| `src/config.ts` | Languages, cookie name and cookie domain, in one place |
| `src/lang.ts` | The rule: `?lang=`, then cookie, then browser language, then English |
| `src/i18n.ts` | i18next set-up; sets `<html lang>` and the page title |
| `src/LanguageSwitcher.tsx` | The switcher: changes language in place, saves the cookie |
| `src/pages/HoursPage.tsx` | `useTranslation()`, a plural, a sentence with a link |
| `i18next.config.mjs`, `check.sh` | Extraction settings and the three checks |

English text stays in the code as each string's default:
`t('closed', 'Closed')`. `npm run i18n:extract` copies it to
`locales/en/translation.json`.

## Run it

```sh
npm ci
npm run build
PORT=5421 npm run serve
```

Then open `http://127.0.0.1:5421/`, `/?lang=es` and `/#/?day=sat&lang=ru`.

```sh
npm run i18n:check   # the three checks
npm run i18n:extract # after changing English text in the code
```

## Notes

- **`?lang=` is removed from the address after it is read.** The choice is in
  the cookie by then. Left in place it would override the switcher on reload.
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

## Not tested

- `BrowserRouter` instead of `HashRouter`. The rule should not care, but this
  was not run.
- `npm run dev`.
- A shared cookie on a parent domain.
- A real static host. `serve.mjs` only imitates one.
- Any browser other than Chromium.

The translation checks for this example run on each pull request through
`.github/workflows/example-caller.yml`.
