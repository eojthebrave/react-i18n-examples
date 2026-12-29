# App embedded in a CMS page (Drupal), React 16

A made-up "Library hours" widget meant to be dropped into a page of a Drupal
site. The branches and hours are invented.

**The page's language always wins.** The app has no switcher, no cookie and no
`?lang=`. A visitor on a Spanish page gets the app in Spanish.

## What to look at

| File | What it shows |
|---|---|
| `src/pageLanguage.js` | The helper: `drupalSettings.path.currentLanguage`, then `<html lang>`, then English |
| `src/i18n.js` | i18next set-up, started with the page's language |
| `src/HoursApp.jsx` | A class component calling `i18next.t()`; a plural; a sentence with a link that keeps the page's path prefix |
| `src/BranchHours.jsx` | A function component: `useTranslation()` |
| `src/index.jsx` | Mounts the app; marks its box `lang="en"` when it falls back to English |
| `test-pages/*.html` | Static stand-ins for CMS pages, with a fake `drupalSettings` and `<html lang>` |
| `i18next.config.mjs`, `check.sh` | Extraction settings and the three checks |

## Run it

```sh
npm ci
npm run build          # writes dist/library-hours.js
PORT=5431 npm run serve
```

Then open `http://127.0.0.1:5431/test-pages/en.html`, `es.html`, `ru.html`,
`fr.html` (no French file: English), `html-lang-only.html`,
`settings-win.html` and `no-hints.html`.

```sh
npm run i18n:check   # the three checks
npm run i18n:extract # after changing English text in the code
```

## Notes

- **Calling `i18next.t()` in a class component is fine here.** The language
  is fixed when the page loads and the strings are in the bundle. This is not
  true for a server-rendered app.
- **Everything around the app belongs to the CMS.** The page title, menus and
  any data the CMS sends are translated there, not in these files.
- **Links to other pages of the site** should use `getPathPrefix()`, so a
  Spanish page links to `/es/...`.
- **The bundler does not matter.** Vite is used because it is small. The
  helper and the set-up file are plain JavaScript and work under webpack.

## Tested

- `npm ci`, build, and `npm run i18n:check` on Node 24.
- `test/prove.cjs`: 22 checks with Playwright (Chromium) against the test
  pages. Run with `npm run build && PLAYWRIGHT_MODULE=/path/to/node_modules/playwright node test/prove.cjs`.
- An earlier trial ran the same helper inside real Drupal pages. That trial is
  not part of this repo.

## Not tested

- This example inside a real Drupal site.
- Region codes from the CMS such as `zh-hans` or `pt-br`.
- Drupal with script aggregation on.
- Any browser other than Chromium.
